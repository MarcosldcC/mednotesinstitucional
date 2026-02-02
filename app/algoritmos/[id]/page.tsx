"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft, Plus, GripVertical, Trash2, Upload, Save, AlertTriangle, HelpCircle, Play, ArrowDown, ChevronDown, ChevronUp, LayoutTemplate, GitBranch, Type, Send, Loader2, CheckCircle2, ChevronRight, X, BookOpen, User } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { mockAlgorithms, mockFlashcards } from "@/lib/mocks"
import { useStudyCategories } from "@/lib/categories"

const statuses = ["draft", "review"]

// Tipos de passos do caso clínico
const caseStepTypes = [
  { value: "INFO", label: "Informação" },
  { value: "QUESTION_SINGLE", label: "Pergunta (única resposta)" },
  { value: "QUESTION_MULTIPLE", label: "Pergunta (múltiplas)" },
  { value: "RESULT_SUCCESS", label: "Resultado (sucesso)" },
  { value: "RESULT_FAIL", label: "Resultado (falha)" },
]

type CaseStep = {
  id: string
  type: string
  title: string
  content: string
  order: number
  options: string[]
  correctOption: number | null
  feedback: string
}

// Dados do paciente para cada caso clínico
type PatientInfo = {
  name: string
  age: string
  symptom: string
  history: string
  medication: string
}

// Caso clínico completo
type ClinicalCase = {
  id: string
  title: string
  patient: PatientInfo
  steps: CaseStep[]
  lives: number // vidas do jogador
  difficulty: string
}

export default function AlgoritmoDetailPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const id = Array.isArray(params.id) ? params.id[0] : params.id
  const isNew = id === "novo"
  
  // Estado para controlar a aba ativa
  const [activeTab, setActiveTab] = useState("metadata")
  
  // Ler a aba da URL ao carregar
  useEffect(() => {
    const tabFromUrl = searchParams.get("tab")
    if (tabFromUrl && ["metadata", "flowchart", "caso-clinico", "flashcards", "pdf"].includes(tabFromUrl)) {
      setActiveTab(tabFromUrl)
    }
  }, [searchParams])

  const { categories, addCategory: addStudyCategory } = useStudyCategories()
  const algorithm = isNew
    ? { id: "", title: "", category: categories[0] ?? "Cardiologia", status: "draft" as const }
    : mockAlgorithms.find((a) => a.id === id) || mockAlgorithms[0]

  const [newCategory, setNewCategory] = useState("")
  const [isAddingCategory, setIsAddingCategory] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const [form, setForm] = useState({
    title: algorithm.title,
    category: algorithm.category,
    status: algorithm.status,
    hasAlert: false,
    alertText: "",
  })

  const addCategory = () => {
    if (newCategory.trim()) {
      const trimmedCategory = newCategory.trim()
      addStudyCategory(trimmedCategory)
      setForm((f) => ({ ...f, category: trimmedCategory }))
      setNewCategory("")
      setIsAddingCategory(false)
    }
  }

  const [flashcards, setFlashcards] = useState(
    mockFlashcards.filter((f) => f.algorithmId === id)
  )

  // Estado inicial vazio - usuário vai criar do zero
  const [flowSteps, setFlowSteps] = useState<Array<{
    id: string
    title: string
    type: string
    items: string
    branchLeft: { title: string; items: string }
    branchRight: { title: string; items: string }
    next: string | null
  }>>([])

  const [showFlowPreview, setShowFlowPreview] = useState(false)
  const [expandedStep, setExpandedStep] = useState<string | null>(null)
  const [stepToDelete, setStepToDelete] = useState<string | null>(null)

  // Estados dos Casos Clínicos (múltiplos casos por algoritmo)
  const [clinicalCases, setClinicalCases] = useState<ClinicalCase[]>([])
  const [caseToDelete, setCaseToDelete] = useState<string | null>(null)

  // Estados do Preview de Flashcards
  const [flashcardPreviewOpen, setFlashcardPreviewOpen] = useState(false)
  const [currentFlashcard, setCurrentFlashcard] = useState(0)
  const [showFlashcardAnswer, setShowFlashcardAnswer] = useState(false)

  const addFlashcard = () => {
    setFlashcards([
      ...flashcards,
      {
        id: Date.now().toString(),
        algorithmId: id as string,
        question: "",
        answer: "",
        order: flashcards.length + 1,
      },
    ])
  }

  const removeFlashcard = (id: string) => {
    setFlashcards(flashcards.filter((f) => f.id !== id))
  }

  const addFlowStep = (type: "header" | "step" | "branch") => {
    const newId = Date.now().toString()
    const titles = {
      header: "Título do caso",
      step: "Novo passo",
      branch: "",
    }
    setFlowSteps([
      ...flowSteps,
      { 
        id: newId, 
        title: titles[type], 
        type, 
        items: "", 
        branchLeft: { title: type === "branch" ? "Opção A" : "", items: "" }, 
        branchRight: { title: type === "branch" ? "Opção B" : "", items: "" }, 
        next: null 
      },
    ])
    setExpandedStep(newId)
  }

  // Funções dos Casos Clínicos
  const removeClinicalCase = (caseId: string) => {
    setClinicalCases(clinicalCases.filter((c) => c.id !== caseId))
    setCaseToDelete(null)
  }

  // Funções do Preview de Flashcards
  const startFlashcardPreview = () => {
    setCurrentFlashcard(0)
    setShowFlashcardAnswer(false)
    setFlashcardPreviewOpen(true)
  }

  const nextFlashcard = () => {
    if (currentFlashcard < flashcards.length - 1) {
      setCurrentFlashcard(currentFlashcard + 1)
      setShowFlashcardAnswer(false)
    }
  }

  const prevFlashcard = () => {
    if (currentFlashcard > 0) {
      setCurrentFlashcard(currentFlashcard - 1)
      setShowFlashcardAnswer(false)
    }
  }

  const handleSave = () => {
    // TODO: Implementar salvamento
    alert("Algoritmo salvo! (Implementar backend)")
  }

  const handleSubmitForReview = async () => {
    setIsSubmitting(true)
    // Simula envio para o servidor
    await new Promise(resolve => setTimeout(resolve, 1500))
    setForm({ ...form, status: "review" })
    setIsSubmitting(false)
    setSubmitted(true)
    // Redireciona para a lista de algoritmos após mostrar o feedback
    setTimeout(() => {
      router.push("/algoritmos")
    }, 1500)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/algoritmos">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-mn-text">
              {isNew ? "Novo Algoritmo" : "Editar Algoritmo"}
            </h1>
            <p className="text-mn-muted">
              {isNew ? "Crie um novo algoritmo clínico" : algorithm.title}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Salvar Rascunho
          </Button>
          <Button 
            className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface min-w-[180px]" 
            onClick={handleSubmitForReview}
            disabled={isSubmitting || submitted}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Enviando...
              </>
            ) : submitted ? (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Enviado!
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Enviar para Análise
              </>
            )}
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="bg-mn-surface-alt">
          <TabsTrigger value="metadata">Metadados</TabsTrigger>
          <TabsTrigger value="flowchart">Fluxograma</TabsTrigger>
          <TabsTrigger value="caso-clinico">Caso Clínico</TabsTrigger>
          <TabsTrigger value="flashcards">Flashcards</TabsTrigger>
          <TabsTrigger value="pdf">PDF</TabsTrigger>
        </TabsList>

        {/* Metadata Tab */}
        <TabsContent value="metadata">
          <Card className="bg-mn-surface border-mn-border">
            <CardHeader>
              <CardTitle>Informações do Algoritmo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-mn-text mb-1.5">
                  Título
                </label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Ex: Insuficiência Cardíaca Aguda"
                  className="bg-mn-surface-alt border-mn-border-light"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-mn-text mb-1.5">
                    Categoria
                  </label>
                  {isAddingCategory ? (
                    <div className="flex gap-2">
                      <Input
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder="Nova categoria..."
                        className="bg-mn-surface-alt border-mn-border-light flex-1"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault()
                            addCategory()
                          } else if (e.key === "Escape") {
                            setIsAddingCategory(false)
                            setNewCategory("")
                          }
                        }}
                        autoFocus
                      />
                      <Button
                        type="button"
                        size="icon"
                        className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                        onClick={addCategory}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Select
                        value={form.category}
                        onValueChange={(v) => setForm({ ...form, category: v })}
                      >
                        <SelectTrigger className="bg-mn-surface-alt border-mn-border-light flex-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => setIsAddingCategory(true)}
                        title="Adicionar nova categoria"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-mn-text mb-1.5">
                    Status
                  </label>
                  <Select
                    value={form.status}
                    onValueChange={(v) => setForm({ ...form, status: v })}
                  >
                    <SelectTrigger className="bg-mn-surface-alt border-mn-border-light">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status === "draft" ? "Rascunho" : "Em Análise"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Alerta Clínico */}
              <div className="pt-4 border-t border-mn-border-light">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                    <label className="text-sm font-medium text-mn-text">
                      Alerta Clínico
                    </label>
                  </div>
                  <Switch
                    checked={form.hasAlert}
                    onCheckedChange={(checked) => setForm({ ...form, hasAlert: checked })}
                  />
                </div>
                {form.hasAlert && (
                  <div className="space-y-2">
                    <Textarea
                      value={form.alertText}
                      onChange={(e) => setForm({ ...form, alertText: e.target.value })}
                      placeholder="Ex: Sempre considerar IAM, TEP e dissecção aórtica em dor torácica aguda. Avaliação imediata necessária"
                      className="bg-mn-surface-alt border-mn-border-light"
                      rows={3}
                    />
                    {form.alertText && (
                      <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-amber-800">{form.alertText}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Flowchart Tab */}
        <TabsContent value="flowchart">
          <Card className="bg-mn-surface border-mn-border">
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <CardTitle>Editor de Fluxograma</CardTitle>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <HelpCircle className="w-4 h-4 text-mn-muted" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80" align="start">
                    <div className="space-y-3">
                      <h4 className="font-semibold text-mn-text">Como criar o fluxograma</h4>
                      <div className="space-y-2 text-sm text-mn-muted">
                        <div className="flex items-start gap-2">
                          <Type className="w-4 h-4 mt-0.5 text-mn-green-900" />
                          <p><strong className="text-mn-text">Cabeçalho:</strong> Título principal do algoritmo (ex: "Paciente com dor torácica").</p>
                        </div>
                        <div className="flex items-start gap-2">
                          <LayoutTemplate className="w-4 h-4 mt-0.5 text-mn-green-900" />
                          <p><strong className="text-mn-text">Passo único:</strong> Uma etapa com título e lista de ações/verificações.</p>
                        </div>
                        <div className="flex items-start gap-2">
                          <GitBranch className="w-4 h-4 mt-0.5 text-mn-green-900" />
                          <p><strong className="text-mn-text">Duas decisões:</strong> Dois cards lado a lado para mostrar caminhos alternativos.</p>
                        </div>
                        <p className="pt-2 border-t border-mn-border-light">Use <strong className="text-mn-text">"Simular"</strong> para ver como ficará no app.</p>
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowFlowPreview(true)}>
                  <Play className="w-4 h-4 mr-2" />
                  Simular
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      Adicionar
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => addFlowStep("header")}>
                      <Type className="w-4 h-4 mr-2" />
                      Cabeçalho
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addFlowStep("step")}>
                      <LayoutTemplate className="w-4 h-4 mr-2" />
                      Passo único
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => addFlowStep("branch")}>
                      <GitBranch className="w-4 h-4 mr-2" />
                      Duas decisões (lado a lado)
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {flowSteps.length === 0 ? (
                  <div className="text-center py-12 text-mn-muted">
                    <GitBranch className="w-12 h-12 mx-auto mb-4 opacity-30" />
                    <p className="font-medium">Nenhum passo criado</p>
                    <p className="text-sm mb-4">Clique em "Adicionar" para começar a montar o fluxograma</p>
                    <div className="flex justify-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => addFlowStep("header")}>
                        <Type className="w-4 h-4 mr-2" /> Cabeçalho
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => addFlowStep("step")}>
                        <LayoutTemplate className="w-4 h-4 mr-2" /> Passo
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => addFlowStep("branch")}>
                        <GitBranch className="w-4 h-4 mr-2" /> Decisões
                      </Button>
                    </div>
                  </div>
                ) : (
                  flowSteps.map((step, index) => (
                    <div
                      key={step.id}
                      className="bg-mn-surface-alt rounded-lg border border-mn-border-light overflow-hidden"
                    >
                      {/* Header do passo */}
                      <div className="flex items-center gap-3 p-4">
                        <GripVertical className="w-5 h-5 text-mn-muted cursor-grab flex-shrink-0" />
                        <span className="text-sm font-medium text-mn-green-900 w-6 flex-shrink-0">{index + 1}</span>
                        
                        {step.type === "branch" ? (
                          <div className="flex-1 flex items-center gap-2 px-3 py-2 bg-mn-surface border border-mn-border-light rounded-md">
                            <GitBranch className="w-4 h-4 text-mn-muted" />
                            <span className="text-sm text-mn-muted">
                              {step.branchLeft?.title && step.branchRight?.title 
                                ? `"${step.branchLeft.title}" | "${step.branchRight.title}"`
                                : "Duas decisões (clique para editar)"
                              }
                            </span>
                          </div>
                        ) : (
                          <Input
                            value={step.title}
                            onChange={(e) => {
                              setFlowSteps(
                                flowSteps.map((s) =>
                                  s.id === step.id ? { ...s, title: e.target.value } : s
                                )
                              )
                            }}
                            placeholder={step.type === "header" ? "Título do caso" : "Título do passo"}
                            className="flex-1 bg-mn-surface border-mn-border-light"
                          />
                        )}
                        
                        <Select
                          value={step.type}
                          onValueChange={(v) => {
                            const updates: Record<string, unknown> = { type: v }
                            if (v === "branch") {
                              updates.branchLeft = step.branchLeft ?? { title: "Opção A", items: "" }
                              updates.branchRight = step.branchRight ?? { title: "Opção B", items: "" }
                            }
                            setFlowSteps(
                              flowSteps.map((s) =>
                                s.id === step.id ? { ...s, ...updates } : s
                              )
                            )
                            setExpandedStep(step.id)
                          }}
                        >
                          <SelectTrigger className="w-40 bg-mn-surface border-mn-border-light">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="header">
                              <div className="flex items-center gap-2">
                                <Type className="w-3 h-3" /> Cabeçalho
                              </div>
                            </SelectItem>
                            <SelectItem value="step">
                              <div className="flex items-center gap-2">
                                <LayoutTemplate className="w-3 h-3" /> Passo único
                              </div>
                            </SelectItem>
                            <SelectItem value="branch">
                              <div className="flex items-center gap-2">
                                <GitBranch className="w-3 h-3" /> Duas decisões
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setExpandedStep(expandedStep === step.id ? null : step.id)}
                        >
                          {expandedStep === step.id ? (
                            <ChevronUp className="w-4 h-4 text-mn-muted" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-mn-muted" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setStepToDelete(step.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                      
                      {/* Conteúdo expandido */}
                      {expandedStep === step.id && (
                        <div className="px-4 pb-4 pt-0 border-t border-mn-border-light">
                          <div className="pt-3">
                            {step.type === "branch" ? (
                              <div className="space-y-4">
                                <p className="text-sm text-mn-muted">
                                  Configure os dois cards que aparecerão lado a lado no fluxograma:
                                </p>
                                <div className="grid grid-cols-2 gap-4">
                                  {/* Card Esquerdo */}
                                  <div className="border-2 border-dashed border-mn-green-900/30 rounded-lg p-4 bg-mn-green-900/5">
                                    <div className="flex items-center gap-2 mb-3">
                                      <div className="w-3 h-3 rounded-full bg-mn-green-900" />
                                      <label className="text-sm font-semibold text-mn-green-900">
                                        Card Esquerdo
                                      </label>
                                    </div>
                                    <div className="space-y-3">
                                      <div>
                                        <label className="block text-xs text-mn-muted mb-1">Título</label>
                                        <Input
                                          value={step.branchLeft?.title ?? ""}
                                          onChange={(e) => {
                                            setFlowSteps(
                                              flowSteps.map((s) =>
                                                s.id === step.id
                                                  ? { ...s, branchLeft: { ...s.branchLeft, title: e.target.value } }
                                                  : s
                                              )
                                            )
                                          }}
                                          placeholder="Ex: Sinais de Alarme?"
                                          className="bg-mn-surface border-mn-border-light"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-xs text-mn-muted mb-1">Itens (um por linha)</label>
                                        <Textarea
                                          value={step.branchLeft?.items ?? ""}
                                          onChange={(e) => {
                                            setFlowSteps(
                                              flowSteps.map((s) =>
                                                s.id === step.id
                                                  ? { ...s, branchLeft: { ...s.branchLeft, items: e.target.value } }
                                                  : s
                                              )
                                            )
                                          }}
                                          placeholder="Supra ST&#10;Instabilidade&#10;Dispneia"
                                          className="bg-mn-surface border-mn-border-light font-mono text-sm"
                                          rows={3}
                                        />
                                      </div>
                                    </div>
                                  </div>

                                  {/* Card Direito */}
                                  <div className="border-2 border-dashed border-blue-500/30 rounded-lg p-4 bg-blue-500/5">
                                    <div className="flex items-center gap-2 mb-3">
                                      <div className="w-3 h-3 rounded-full bg-blue-500" />
                                      <label className="text-sm font-semibold text-blue-600">
                                        Card Direito
                                      </label>
                                    </div>
                                    <div className="space-y-3">
                                      <div>
                                        <label className="block text-xs text-mn-muted mb-1">Título</label>
                                        <Input
                                          value={step.branchRight?.title ?? ""}
                                          onChange={(e) => {
                                            setFlowSteps(
                                              flowSteps.map((s) =>
                                                s.id === step.id
                                                  ? { ...s, branchRight: { ...s.branchRight, title: e.target.value } }
                                                  : s
                                              )
                                            )
                                          }}
                                          placeholder="Ex: Estável?"
                                          className="bg-mn-surface border-mn-border-light"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-xs text-mn-muted mb-1">Itens (um por linha)</label>
                                        <Textarea
                                          value={step.branchRight?.items ?? ""}
                                          onChange={(e) => {
                                            setFlowSteps(
                                              flowSteps.map((s) =>
                                                s.id === step.id
                                                  ? { ...s, branchRight: { ...s.branchRight, items: e.target.value } }
                                                  : s
                                              )
                                            )
                                          }}
                                          placeholder="Investigação&#10;complementar"
                                          className="bg-mn-surface border-mn-border-light font-mono text-sm"
                                          rows={3}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <>
                                <label className="block text-sm text-mn-muted mb-1.5">
                                  Itens / Ações (um por linha)
                                </label>
                                <Textarea
                                  value={step.items}
                                  onChange={(e) => {
                                    setFlowSteps(
                                      flowSteps.map((s) =>
                                        s.id === step.id ? { ...s, items: e.target.value } : s
                                      )
                                    )
                                  }}
                                  placeholder="Ex:&#10;ECG em até 10 minutos&#10;Oximetria&#10;Acesso venoso"
                                  className="bg-mn-surface border-mn-border-light font-mono text-sm"
                                  rows={4}
                                />
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Flowchart Preview Dialog */}
        <Dialog open={showFlowPreview} onOpenChange={setShowFlowPreview}>
          <DialogContent className="bg-mn-surface border-mn-border max-w-md">
            <DialogHeader>
              <DialogTitle>Preview do Fluxograma</DialogTitle>
            </DialogHeader>
            <div className="bg-mn-surface-alt rounded-lg p-4 max-h-[60vh] overflow-y-auto">
              <h3 className="text-center font-semibold text-mn-text mb-4">Fluxograma de Decisão</h3>
              <div className="space-y-3">
                {flowSteps.map((step, index) => (
                  <div key={step.id}>
                    {/* Bloco do passo */}
                    {step.type === "branch" ? (
                      <div>
                        <div className="flex gap-3">
                          <div className="flex-1 rounded-lg p-3 bg-white border border-mn-border-light">
                            <p className="font-medium text-mn-text">
                              {step.branchLeft?.title || "Card esquerdo"}
                            </p>
                            {step.branchLeft?.items && (
                              <ul className="mt-2 space-y-1">
                                {step.branchLeft.items.split("\n").filter((item: string) => item.trim()).map((item: string, i: number) => (
                                  <li key={i} className="text-sm text-mn-muted flex items-start gap-2">
                                    <span>•</span> {item.trim()}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                          <div className="flex-1 rounded-lg p-3 bg-white border border-mn-border-light">
                            <p className="font-medium text-mn-text">
                              {step.branchRight?.title || "Card direito"}
                            </p>
                            {step.branchRight?.items && (
                              <ul className="mt-2 space-y-1">
                                {step.branchRight.items.split("\n").filter((item: string) => item.trim()).map((item: string, i: number) => (
                                  <li key={i} className="text-sm text-mn-muted flex items-start gap-2">
                                    <span>•</span> {item.trim()}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`rounded-lg p-3 ${
                          step.type === "header"
                            ? "bg-mn-green-900 text-mn-surface"
                            : "bg-white border border-mn-border-light"
                        }`}
                      >
                        <p className={`font-medium ${step.type === "header" ? "text-mn-surface" : "text-mn-text"}`}>
                          {index + 1}. {step.title}
                        </p>
                        {step.items && step.type !== "header" && (
                          <ul className="mt-2 space-y-1">
                            {step.items.split("\n").filter((item: string) => item.trim()).map((item: string, i: number) => (
                              <li key={i} className="text-sm text-mn-muted flex items-start gap-2">
                                <span>•</span> {item.trim()}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                    
                    {/* Seta para próximo */}
                    {index < flowSteps.length - 1 && (
                      <div className="flex justify-center py-2">
                        <ArrowDown className="w-5 h-5 text-mn-muted" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setShowFlowPreview(false)}>
                Fechar
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Step Confirmation Dialog */}
        <AlertDialog open={!!stepToDelete} onOpenChange={(open) => !open && setStepToDelete(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir passo?</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir este passo do fluxograma? Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  if (stepToDelete) {
                    setFlowSteps(flowSteps.filter((s) => s.id !== stepToDelete))
                    setStepToDelete(null)
                  }
                }}
                className="bg-red-600 hover:bg-red-700"
              >
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Casos Clínicos Tab */}
        <TabsContent value="caso-clinico">
          <Card className="bg-mn-surface border-mn-border">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Casos Clínicos ({clinicalCases.length})</CardTitle>
                <p className="text-sm text-mn-muted mt-1">
                  Cada algoritmo pode ter vários casos clínicos com diferentes situações
                </p>
              </div>
              <Button onClick={() => router.push(`/algoritmos/${id}/caso/novo`)}>
                <Plus className="w-4 h-4 mr-2" />
                Novo Caso Clínico
              </Button>
            </CardHeader>
            <CardContent>
              {clinicalCases.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-mn-border-light rounded-lg">
                  <Play className="w-12 h-12 text-mn-muted mx-auto mb-4" />
                  <h3 className="font-medium text-mn-text mb-2">Nenhum caso clínico criado</h3>
                  <p className="text-sm text-mn-muted mb-4">
                    Crie casos clínicos com diferentes pacientes e situações
                  </p>
                  <Button onClick={() => router.push(`/algoritmos/${id}/caso/novo`)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Criar Primeiro Caso
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {clinicalCases.map((clinicalCase, caseIndex) => (
                    <div
                      key={clinicalCase.id}
                      className="flex items-center justify-between p-4 border border-mn-border-light rounded-lg hover:bg-mn-surface-alt transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <span className="flex items-center justify-center w-10 h-10 rounded-full bg-mn-green-900 text-mn-surface text-sm font-bold">
                          {caseIndex + 1}
                        </span>
                        <div>
                          <h4 className="font-semibold text-mn-text">{clinicalCase.title || "Caso sem título"}</h4>
                          <div className="flex items-center gap-4 text-sm text-mn-muted mt-1">
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {clinicalCase.patient.name || "Paciente não definido"}
                              {clinicalCase.patient.age && `, ${clinicalCase.patient.age}`}
                            </span>
                            <span>{clinicalCase.steps.length} telas</span>
                            <span>{clinicalCase.lives} ❤️</span>
                            <Badge variant="outline" className="text-xs">
                              {clinicalCase.difficulty === "beginner" ? "Iniciante" : clinicalCase.difficulty === "intermediate" ? "Intermediário" : "Avançado"}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => router.push(`/algoritmos/${id}/caso/${clinicalCase.id}`)}
                        >
                          Editar
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setCaseToDelete(clinicalCase.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Delete Case Confirmation */}
          <AlertDialog open={!!caseToDelete} onOpenChange={(open) => !open && setCaseToDelete(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Excluir caso clínico?</AlertDialogTitle>
                <AlertDialogDescription>
                  Tem certeza que deseja excluir este caso clínico? Esta ação não pode ser desfeita.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => caseToDelete && removeClinicalCase(caseToDelete)} className="bg-red-600 hover:bg-red-700">
                  Excluir
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </TabsContent>

        {/* Flashcards Tab */}
        <TabsContent value="flashcards">
          <Card className="bg-mn-surface border-mn-border">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Flashcards ({flashcards.length})</CardTitle>
                <p className="text-sm text-mn-muted mt-1">
                  Cards de revisão rápida para memorização
                </p>
              </div>
              <div className="flex gap-2">
                {flashcards.length > 0 && (
                  <Button variant="outline" size="sm" onClick={startFlashcardPreview}>
                    <Play className="w-4 h-4 mr-2" />
                    Simular
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={addFlashcard}>
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Flashcard
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {flashcards.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-mn-border-light rounded-lg">
                    <BookOpen className="w-12 h-12 text-mn-muted mx-auto mb-4" />
                    <h3 className="font-medium text-mn-text mb-2">Nenhum flashcard criado</h3>
                    <p className="text-sm text-mn-muted mb-4">
                      Crie flashcards para revisão rápida do conteúdo
                    </p>
                    <Button onClick={addFlashcard}>
                      <Plus className="w-4 h-4 mr-2" />
                      Criar Primeiro Flashcard
                    </Button>
                  </div>
                ) : (
                  flashcards.map((card, index) => (
                    <div
                      key={card.id}
                      className="p-4 bg-mn-surface-alt rounded-lg border border-mn-border-light space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-mn-text">
                          Flashcard #{index + 1}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFlashcard(card.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                      <div>
                        <label className="block text-sm text-mn-muted mb-1">
                          Pergunta
                        </label>
                        <Textarea
                          value={card.question}
                          onChange={(e) => {
                            setFlashcards(
                              flashcards.map((f) =>
                                f.id === card.id
                                  ? { ...f, question: e.target.value }
                                  : f
                              )
                            )
                          }}
                          placeholder="Digite a pergunta..."
                          className="bg-mn-surface border-mn-border-light"
                        />
                      </div>
                      <div>
                        <label className="block text-sm text-mn-muted mb-1">
                          Resposta
                        </label>
                        <Textarea
                          value={card.answer}
                          onChange={(e) => {
                            setFlashcards(
                              flashcards.map((f) =>
                                f.id === card.id
                                  ? { ...f, answer: e.target.value }
                                  : f
                              )
                            )
                          }}
                          placeholder="Digite a resposta..."
                          className="bg-mn-surface border-mn-border-light"
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Flashcard Preview Dialog */}
          <Dialog open={flashcardPreviewOpen} onOpenChange={setFlashcardPreviewOpen}>
            <DialogContent className="bg-mn-green-900 border-none max-w-md">
              <DialogHeader>
                <DialogTitle className="text-mn-surface">
                  Flashcards - {form.title || "Revisão"}
                </DialogTitle>
              </DialogHeader>
              {flashcards.length > 0 && flashcards[currentFlashcard] && (
                <div className="space-y-4">
                  {/* Progress */}
                  <div className="flex items-center justify-between text-mn-surface/80">
                    <span className="text-sm">
                      Card {currentFlashcard + 1} de {flashcards.length}
                    </span>
                    <div className="flex gap-1">
                      {flashcards.map((_, i) => (
                        <div
                          key={i}
                          className={`w-2 h-2 rounded-full ${
                            i === currentFlashcard ? "bg-mn-surface" : "bg-mn-surface/30"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Card */}
                  <div 
                    className="bg-mn-surface rounded-xl p-6 min-h-[200px] flex flex-col cursor-pointer transition-all hover:shadow-lg"
                    onClick={() => setShowFlashcardAnswer(!showFlashcardAnswer)}
                  >
                    {!showFlashcardAnswer ? (
                      <>
                        <div className="text-xs text-mn-muted uppercase tracking-wide mb-2">Pergunta</div>
                        <p className="text-mn-text text-lg flex-1">{flashcards[currentFlashcard].question || "Sem pergunta definida"}</p>
                        <p className="text-sm text-mn-muted text-center mt-4">Toque para ver a resposta</p>
                      </>
                    ) : (
                      <>
                        <div className="text-xs text-green-600 uppercase tracking-wide mb-2">Resposta</div>
                        <p className="text-mn-text text-lg flex-1">{flashcards[currentFlashcard].answer || "Sem resposta definida"}</p>
                        <p className="text-sm text-mn-muted text-center mt-4">Toque para ver a pergunta</p>
                      </>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex justify-between">
                    <Button 
                      variant="outline" 
                      onClick={prevFlashcard}
                      disabled={currentFlashcard === 0}
                      className="bg-transparent border-mn-surface/30 text-mn-surface hover:bg-mn-surface/10"
                    >
                      <ChevronDown className="w-4 h-4 mr-2 rotate-90" />
                      Anterior
                    </Button>
                    {currentFlashcard < flashcards.length - 1 ? (
                      <Button 
                        onClick={nextFlashcard}
                        className="bg-mn-surface text-mn-green-900 hover:bg-mn-surface/90"
                      >
                        Próximo
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    ) : (
                      <Button 
                        onClick={() => setFlashcardPreviewOpen(false)}
                        className="bg-mn-surface text-mn-green-900 hover:bg-mn-surface/90"
                      >
                        Finalizar
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </TabsContent>

        {/* PDF Tab */}
        <TabsContent value="pdf">
          <Card className="bg-mn-surface border-mn-border">
            <CardHeader>
              <CardTitle>Upload de PDF</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-mn-border-light rounded-lg p-12 text-center">
                <Upload className="w-12 h-12 text-mn-muted mx-auto mb-4" />
                <p className="text-mn-text font-medium mb-2">
                  Arraste um arquivo PDF ou clique para selecionar
                </p>
                <p className="text-sm text-mn-muted mb-4">
                  Tamanho máximo: 10MB
                </p>
                <Button variant="outline">Selecionar Arquivo</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
