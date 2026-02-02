"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { 
  ArrowLeft, Plus, Trash2, Save, Play, User, ChevronRight, ChevronDown, CheckCircle2, X, Send, Loader2, AlertTriangle,
  Clock, Calendar, Heart, Star, Shield, Activity, Stethoscope, Pill, Syringe, Thermometer, Award, Target, TrendingUp, FileText, ClipboardCheck, BadgeCheck, CircleCheck, ImageIcon, Upload
} from "lucide-react"

// Tipos de passos do caso clínico
const caseStepTypes = [
  { value: "INFO", label: "Informação" },
  { value: "QUESTION", label: "Pergunta" },
]

// Ícones disponíveis para o resumo de desempenho
const availableIcons = [
  { value: "clock", label: "Relógio", icon: Clock },
  { value: "calendar", label: "Calendário", icon: Calendar },
  { value: "heart", label: "Coração", icon: Heart },
  { value: "star", label: "Estrela", icon: Star },
  { value: "shield", label: "Escudo", icon: Shield },
  { value: "activity", label: "Atividade", icon: Activity },
  { value: "stethoscope", label: "Estetoscópio", icon: Stethoscope },
  { value: "pill", label: "Medicamento", icon: Pill },
  { value: "syringe", label: "Seringa", icon: Syringe },
  { value: "thermometer", label: "Termômetro", icon: Thermometer },
  { value: "award", label: "Prêmio", icon: Award },
  { value: "target", label: "Alvo", icon: Target },
  { value: "trending-up", label: "Tendência", icon: TrendingUp },
  { value: "file-text", label: "Documento", icon: FileText },
  { value: "clipboard-check", label: "Checklist", icon: ClipboardCheck },
  { value: "badge-check", label: "Verificado", icon: BadgeCheck },
  { value: "circle-check", label: "Concluído", icon: CircleCheck },
]

type PerformanceItem = {
  id: string
  icon: string
  text: string
}

type InfoItem = {
  id: string
  icon: string
  text: string
}

type CaseStep = {
  id: string
  type: string
  title: string
  showContent: boolean
  content: string
  showInfoItems: boolean
  infoItems: InfoItem[]
  question: string
  order: number
  options: string[]
  correctOption: number | null
  feedbackCorrect: string
  feedbackWrong: string
}

type PatientInfo = {
  name: string
  age: string
  photo: string
  symptom: string
  history: string
  medication: string
}

export default function CasoClinicoPage() {
  const params = useParams()
  const router = useRouter()
  const algorithmId = Array.isArray(params.id) ? params.id[0] : params.id
  const casoId = Array.isArray(params.casoId) ? params.casoId[0] : params.casoId
  const isNew = casoId === "novo"

  const [form, setForm] = useState({
    title: isNew ? "" : "Caso Clínico - Cefaleia",
    lives: 3,
    difficulty: "intermediate",
  })

  const [patient, setPatient] = useState<PatientInfo>({
    name: "",
    age: "",
    photo: "",
    symptom: "",
    history: "",
    medication: "",
  })

  const [steps, setSteps] = useState<CaseStep[]>([])
  const [stepToDelete, setStepToDelete] = useState<string | null>(null)
  const [stepTypeChange, setStepTypeChange] = useState<{ stepId: string; newType: string } | null>(null)
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set())
  const [previewOpen, setPreviewOpen] = useState(false)
  const [currentPreviewStep, setCurrentPreviewStep] = useState(0)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [previewLives, setPreviewLives] = useState(3)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [singleStepPreview, setSingleStepPreview] = useState<CaseStep | null>(null)
  const [previewSelectedOption, setPreviewSelectedOption] = useState<number | null>(null)
  
  // Estado para resultado final
  const [stepsFinished, setStepsFinished] = useState(false)
  const [result, setResult] = useState({
    xpGained: 15,
    title: "Caso Concluído",
    subtitle: "Você finalizou o atendimento do paciente com sucesso.",
    performanceItems: [
      { id: "1", icon: "clock", text: "Tempo total: 0m 20s" },
      { id: "2", icon: "clipboard-check", text: "Atendimento completo" },
      { id: "3", icon: "circle-check", text: "Condutas adequadas" },
      { id: "4", icon: "heart", text: "Paciente estabilizado" },
    ] as PerformanceItem[],
  })

  // Funções de gerenciamento de telas/steps
  const addStep = () => {
    const newStep: CaseStep = {
      id: Date.now().toString(),
      type: "INFO",
      title: "",
      showContent: false,
      content: "",
      showInfoItems: false,
      infoItems: [],
      question: "",
      order: steps.length + 1,
      options: [],
      correctOption: null,
      feedbackCorrect: "",
      feedbackWrong: "",
    }
    setSteps([...steps, newStep])
    // Nova tela já vem expandida
    setExpandedSteps(new Set([...expandedSteps, newStep.id]))
  }

  const toggleStepExpanded = (stepId: string) => {
    const newExpanded = new Set(expandedSteps)
    if (newExpanded.has(stepId)) {
      newExpanded.delete(stepId)
    } else {
      newExpanded.add(stepId)
    }
    setExpandedSteps(newExpanded)
  }

  const markStepDone = (stepId: string) => {
    const newExpanded = new Set(expandedSteps)
    newExpanded.delete(stepId)
    setExpandedSteps(newExpanded)
  }

  // Letras para opções
  const optionLetters = ["A", "B", "C", "D", "E", "F", "G", "H"]

  const removeStep = (stepId: string) => {
    setSteps(steps.filter((s) => s.id !== stepId))
    setStepToDelete(null)
  }

  // Verifica se uma tela tem conteúdo preenchido
  const stepHasContent = (step: CaseStep) => {
    if (step.type === "INFO") {
      return step.title || step.content || step.infoItems.length > 0
    }
    if (step.type === "QUESTION") {
      return step.question || step.options.some(o => o) || step.feedbackCorrect || step.feedbackWrong
    }
    return false
  }

  // Tenta mudar o tipo da tela (com confirmação se tiver conteúdo)
  const tryChangeStepType = (stepId: string, newType: string) => {
    const step = steps.find(s => s.id === stepId)
    if (!step || step.type === newType) return
    
    if (stepHasContent(step)) {
      // Tem conteúdo, pedir confirmação
      setStepTypeChange({ stepId, newType })
    } else {
      // Não tem conteúdo, pode mudar direto
      confirmChangeStepType(stepId, newType)
    }
  }

  // Confirma a mudança de tipo e limpa os campos
  const confirmChangeStepType = (stepId: string, newType: string) => {
    setSteps(steps.map((s) => {
      if (s.id === stepId) {
        // Limpar todos os campos e definir o novo tipo
        return {
          ...s,
          type: newType,
          title: "",
          showContent: false,
          content: "",
          showInfoItems: false,
          infoItems: [],
          question: "",
          options: newType === "QUESTION" ? ["", "", ""] : [],
          correctOption: null,
          feedbackCorrect: "",
          feedbackWrong: "",
        }
      }
      return s
    }))
    setStepTypeChange(null)
  }

  const updateStep = (stepId: string, updates: Partial<CaseStep>) => {
    setSteps(steps.map((s) => {
      if (s.id === stepId) {
        const newStep = { ...s, ...updates }
        return newStep
      }
      return s
    }))
  }

  const addOption = (stepId: string) => {
    setSteps(
      steps.map((s) =>
        s.id === stepId ? { ...s, options: [...s.options, ""] } : s
      )
    )
  }

  const updateOption = (stepId: string, optionIndex: number, value: string) => {
    setSteps(
      steps.map((s) =>
        s.id === stepId
          ? { ...s, options: s.options.map((o, i) => (i === optionIndex ? value : o)) }
          : s
      )
    )
  }

  const removeOption = (stepId: string, optionIndex: number) => {
    setSteps(
      steps.map((s) =>
        s.id === stepId
          ? { ...s, options: s.options.filter((_, i) => i !== optionIndex) }
          : s
      )
    )
  }

  // Funções para gerenciar itens de informação (pontuação com ícones)
  const addInfoItem = (stepId: string) => {
    const newItem: InfoItem = {
      id: Date.now().toString(),
      icon: "circle-check",
      text: "",
    }
    setSteps(
      steps.map((s) =>
        s.id === stepId ? { ...s, infoItems: [...s.infoItems, newItem] } : s
      )
    )
  }

  const updateInfoItem = (stepId: string, itemId: string, updates: Partial<InfoItem>) => {
    setSteps(
      steps.map((s) =>
        s.id === stepId
          ? {
              ...s,
              infoItems: s.infoItems.map((item) =>
                item.id === itemId ? { ...item, ...updates } : item
              ),
            }
          : s
      )
    )
  }

  const removeInfoItem = (stepId: string, itemId: string) => {
    setSteps(
      steps.map((s) =>
        s.id === stepId
          ? { ...s, infoItems: s.infoItems.filter((item) => item.id !== itemId) }
          : s
      )
    )
  }

  // Preview
  const startPreview = () => {
    setCurrentPreviewStep(0)
    setSelectedOption(null)
    setPreviewLives(form.lives)
    setPreviewOpen(true)
  }

  const nextPreviewStep = () => {
    // Permite ir até steps.length + 1 (tela de resultado)
    if (currentPreviewStep <= steps.length) {
      setCurrentPreviewStep(currentPreviewStep + 1)
      setSelectedOption(null)
    }
  }

  const handleSave = () => {
    alert("Caso clínico salvo! (Implementar backend)")
  }

  const handleSubmitForReview = async () => {
    // Usado no botão do header (enviar para análise geral)
    setIsSubmitting(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsSubmitting(false)
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
  }

  const handleFinishCase = async () => {
    // Salva o caso e volta para a tela do algoritmo
    setIsSubmitting(true)
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsSubmitting(false)
    router.push(`/algoritmos/${algorithmId}?tab=caso-clinico`)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push(`/algoritmos/${algorithmId}`)}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-mn-text">
              {isNew ? "Novo Caso Clínico" : "Editar Caso Clínico"}
            </h1>
            <p className="text-sm text-mn-muted">
              Configure as informações do paciente e crie as telas da simulação
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {steps.length > 0 && (
            <Button variant="outline" onClick={startPreview}>
              <Play className="w-4 h-4 mr-2" />
              Simular
            </Button>
          )}
          <Button variant="outline" onClick={handleSave}>
            <Save className="w-4 h-4 mr-2" />
            Salvar
          </Button>
          <Button
            onClick={handleSubmitForReview}
            disabled={isSubmitting || submitted}
            className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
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

      {/* Título do Caso */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle>Informações do Caso</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-mn-text mb-1.5">
              Título do Caso
            </label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Ex: Paciente com cefaleia crônica"
              className="bg-mn-surface-alt border-mn-border-light"
            />
          </div>
          <div className="flex gap-4">
            <div>
              <label className="block text-sm font-medium text-mn-text mb-1.5">
                Vidas
              </label>
              <Select
                value={form.lives.toString()}
                onValueChange={(v) => setForm({ ...form, lives: parseInt(v) })}
              >
                <SelectTrigger className="w-28 bg-mn-surface-alt border-mn-border-light">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 ❤️</SelectItem>
                  <SelectItem value="2">2 ❤️</SelectItem>
                  <SelectItem value="3">3 ❤️</SelectItem>
                  <SelectItem value="4">4 ❤️</SelectItem>
                  <SelectItem value="5">5 ❤️</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-medium text-mn-text mb-1.5">
                Dificuldade
              </label>
              <Select
                value={form.difficulty}
                onValueChange={(v) => setForm({ ...form, difficulty: v })}
              >
                <SelectTrigger className="w-40 bg-mn-surface-alt border-mn-border-light">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Iniciante</SelectItem>
                  <SelectItem value="intermediate">Intermediário</SelectItem>
                  <SelectItem value="advanced">Avançado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Informações do Paciente */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Informações do Paciente
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            {/* Foto do Paciente */}
            <div className="flex-shrink-0">
              <label className="block text-sm font-medium text-mn-text mb-1.5">
                Foto
              </label>
              <div className="relative">
                {patient.photo ? (
                  <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-mn-border-light">
                    <img 
                      src={patient.photo} 
                      alt="Foto do paciente" 
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setPatient({ ...patient, photo: "" })}
                      className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-24 h-24 border-2 border-dashed border-mn-border-light rounded-lg cursor-pointer hover:border-mn-green-900 hover:bg-mn-surface-alt transition-colors">
                    <Upload className="w-6 h-6 text-mn-muted mb-1" />
                    <span className="text-xs text-mn-muted">Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          const reader = new FileReader()
                          reader.onloadend = () => {
                            setPatient({ ...patient, photo: reader.result as string })
                          }
                          reader.readAsDataURL(file)
                        }
                      }}
                    />
                  </label>
                )}
              </div>
            </div>

            {/* Nome e Idade */}
            <div className="flex-1 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-mn-text mb-1.5">
                  Nome do Paciente
                </label>
                <Input
                  value={patient.name}
                  onChange={(e) => setPatient({ ...patient, name: e.target.value })}
                  placeholder="Ex: João Silva"
                  className="bg-mn-surface-alt border-mn-border-light"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-mn-text mb-1.5">
                  Idade
                </label>
                <Input
                  value={patient.age}
                  onChange={(e) => setPatient({ ...patient, age: e.target.value })}
                  placeholder="Ex: 52 anos"
                  className="bg-mn-surface-alt border-mn-border-light"
                />
              </div>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-mn-text mb-1.5">
              Sintoma Principal
            </label>
            <Textarea
              value={patient.symptom}
              onChange={(e) => setPatient({ ...patient, symptom: e.target.value })}
              placeholder="Ex: Dor de cabeça persistente há 3 dias e histórico de pressão alta sem tratamento regular."
              className="bg-mn-surface-alt border-mn-border-light"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-mn-text mb-1.5">
              Histórico Prévio
            </label>
            <Textarea
              value={patient.history}
              onChange={(e) => setPatient({ ...patient, history: e.target.value })}
              placeholder="Ex: Hipertensão arterial não tratada, sobrepeso, sedentarismo e pai faleceu de infarto aos 55 anos."
              className="bg-mn-surface-alt border-mn-border-light"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-mn-text mb-1.5">
              Medicação Usual
            </label>
            <Input
              value={patient.medication}
              onChange={(e) => setPatient({ ...patient, medication: e.target.value })}
              placeholder="Ex: Apenas 1-2 vezes AINE para dores"
              className="bg-mn-surface-alt border-mn-border-light"
            />
          </div>
        </CardContent>
      </Card>

      {/* Telas da Simulação */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Telas da Simulação ({steps.length})</CardTitle>
            <p className="text-sm text-mn-muted mt-1">
              Crie as telas que o aluno verá durante a simulação
            </p>
          </div>
          {!stepsFinished ? (
            <div className="flex gap-2">
              <Button onClick={addStep} variant="outline">
                <Plus className="w-4 h-4 mr-2" />
                Nova Tela
              </Button>
              {steps.length > 0 && (
                <Button onClick={() => setStepsFinished(true)} className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface">
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Criei todas telas
                </Button>
              )}
            </div>
          ) : (
            <Button onClick={() => setStepsFinished(false)} variant="outline">
              Editar Telas
            </Button>
          )}
        </CardHeader>
        <CardContent>
          {steps.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-mn-border-light rounded-lg">
              <Play className="w-12 h-12 text-mn-muted mx-auto mb-4" />
              <h3 className="font-medium text-mn-text mb-2">Nenhuma tela criada</h3>
              <p className="text-sm text-mn-muted mb-4">
                Crie telas para montar a simulação do caso clínico
              </p>
              <Button onClick={addStep}>
                <Plus className="w-4 h-4 mr-2" />
                Criar Primeira Tela
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {steps.map((step, index) => {
                const isExpanded = expandedSteps.has(step.id)
                const stepTypeLabel = caseStepTypes.find(t => t.value === step.type)?.label || step.type
                const hasContent = step.type === "INFO" ? (step.title || step.content) : (step.question && step.options.some(o => o))
                
                return (
                <div
                  key={step.id}
                  className={`border rounded-lg overflow-hidden transition-all ${
                    isExpanded ? "border-mn-green-900" : hasContent ? "border-green-500" : "border-mn-border-light"
                  }`}
                >
                  {/* Step Header - Clicável */}
                  <div 
                    className={`flex items-center gap-3 p-4 cursor-pointer transition-colors ${
                      isExpanded ? "bg-mn-green-900/10" : hasContent ? "bg-green-50" : "bg-mn-surface-alt"
                    }`}
                    onClick={() => toggleStepExpanded(step.id)}
                  >
                    <span className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${
                      hasContent && !isExpanded ? "bg-green-500 text-white" : "bg-mn-green-900 text-mn-surface"
                    }`}>
                      {hasContent && !isExpanded ? "✓" : index + 1}
                    </span>
                    <div className="flex-1">
                      <span className="font-medium text-mn-text">Tela {index + 1}</span>
                      <span className="text-mn-muted text-sm ml-2">• {stepTypeLabel}</span>
                      {!isExpanded && hasContent && (
                        <span className="text-mn-muted text-sm ml-2">
                          {step.type === "INFO" ? `- ${step.title || step.content?.substring(0, 30)}...` : `- ${step.question?.substring(0, 30)}...`}
                        </span>
                      )}
                    </div>
                    {isExpanded && (
                      <Select
                        value={step.type}
                        onValueChange={(v) => tryChangeStepType(step.id, v)}
                      >
                        <SelectTrigger className="w-48 bg-mn-surface border-mn-border-light" onClick={(e) => e.stopPropagation()}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {caseStepTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        setStepToDelete(step.id)
                      }}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                    <ChevronDown className={`w-5 h-5 text-mn-muted transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                  </div>

                  {/* Step Content - Só mostra se expandido */}
                  {isExpanded && (
                  <div className="p-4 space-y-4">
                    {/* Campos para tipo Informação */}
                    {step.type === "INFO" && (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-mn-text mb-1.5">
                            Título
                          </label>
                          <Input
                            value={step.title}
                            onChange={(e) => updateStep(step.id, { title: e.target.value })}
                            placeholder="Ex: Medida de Pressão Arterial, Resultado do Exame..."
                            className="bg-mn-surface-alt border-mn-border-light"
                          />
                        </div>

                        {/* Switch para Texto Corrido */}
                        <div className="flex items-center justify-between border border-mn-border-light rounded-lg p-3">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={step.showContent}
                              onCheckedChange={(checked) => updateStep(step.id, { showContent: checked })}
                            />
                            <span className="text-sm font-medium text-mn-text">Texto corrido</span>
                          </div>
                        </div>
                        {step.showContent && (
                          <div>
                            <label className="block text-sm font-medium text-mn-text mb-1.5">
                              Conteúdo
                            </label>
                            <Textarea
                              value={step.content}
                              onChange={(e) => updateStep(step.id, { content: e.target.value })}
                              placeholder="Descreva as informações, resultados de exames, orientações..."
                              className="bg-mn-surface-alt border-mn-border-light"
                              rows={4}
                            />
                          </div>
                        )}

                        {/* Switch para Pontuação com Ícones */}
                        <div className="flex items-center justify-between border border-mn-border-light rounded-lg p-3">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={step.showInfoItems}
                              onCheckedChange={(checked) => updateStep(step.id, { showInfoItems: checked })}
                            />
                            <span className="text-sm font-medium text-mn-text">Pontuação com ícones</span>
                          </div>
                          {step.showInfoItems && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => addInfoItem(step.id)}
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Adicionar
                            </Button>
                          )}
                        </div>
                        {step.showInfoItems && (
                          <div className="space-y-3 pl-4 border-l-2 border-mn-green-900/30">
                            {step.infoItems.map((item) => {
                              const IconComponent = availableIcons.find(ic => ic.value === item.icon)?.icon || CircleCheck
                              return (
                                <div key={item.id} className="flex items-center gap-3 p-3 bg-mn-surface-alt rounded-lg">
                                  <Select
                                    value={item.icon}
                                    onValueChange={(value) => updateInfoItem(step.id, item.id, { icon: value })}
                                  >
                                    <SelectTrigger className="w-[140px] bg-mn-surface border-mn-border-light">
                                      <SelectValue>
                                        <span className="flex items-center gap-2">
                                          <IconComponent className="w-4 h-4" />
                                          {availableIcons.find(ic => ic.value === item.icon)?.label || "Ícone"}
                                        </span>
                                      </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                      {availableIcons.map((ic) => {
                                        const Icon = ic.icon
                                        return (
                                          <SelectItem key={ic.value} value={ic.value}>
                                            <span className="flex items-center gap-2">
                                              <Icon className="w-4 h-4" />
                                              {ic.label}
                                            </span>
                                          </SelectItem>
                                        )
                                      })}
                                    </SelectContent>
                                  </Select>
                                  <Input
                                    value={item.text}
                                    onChange={(e) => updateInfoItem(step.id, item.id, { text: e.target.value })}
                                    placeholder="Ex: Repouso adequado, Técnica correta..."
                                    className="flex-1 bg-mn-surface border-mn-border-light"
                                  />
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removeInfoItem(step.id, item.id)}
                                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              )
                            })}
                            {step.infoItems.length === 0 && (
                              <p className="text-sm text-mn-muted text-center py-4">
                                Adicione itens com ícones
                              </p>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {/* Campos para tipos de Pergunta */}
                    {step.type === "QUESTION" && (
                      <>
                        {/* Toggle para título da tela */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={step.showContent}
                              onCheckedChange={(checked) => updateStep(step.id, { showContent: checked })}
                            />
                            <label className="text-sm font-medium text-mn-text">
                              Adicionar título da tela
                            </label>
                          </div>
                        </div>

                        {step.showContent && (
                          <div>
                            <label className="block text-sm font-medium text-mn-text mb-1.5">
                              Título da Tela
                            </label>
                            <Input
                              value={step.content}
                              onChange={(e) => updateStep(step.id, { content: e.target.value })}
                              placeholder="Ex: Triagem Inicial, Avaliação Clínica..."
                              className="bg-mn-surface-alt border-mn-border-light"
                            />
                          </div>
                        )}

                        <div>
                          <label className="block text-sm font-medium text-mn-text mb-1.5">
                            Pergunta
                          </label>
                          <Input
                            value={step.question}
                            onChange={(e) => updateStep(step.id, { question: e.target.value })}
                            placeholder="Ex: Qual deve ser sua primeira conduta?"
                            className="bg-mn-surface-alt border-mn-border-light"
                          />
                        </div>
                      </>
                    )}

                    {/* Options for question types */}
                    {step.type === "QUESTION" && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm font-medium text-mn-text">
                            Opções de Resposta
                          </label>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => addOption(step.id)}
                            disabled={step.options.length >= 8}
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Adicionar
                          </Button>
                        </div>
                        <div className="space-y-2">
                          {step.options.map((option, optIndex) => (
                            <div key={optIndex} className="flex items-center gap-2">
                              <span className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 font-bold text-sm ${
                                step.correctOption === optIndex
                                  ? "border-green-500 bg-green-500 text-white"
                                  : "border-mn-green-900 bg-mn-green-900 text-white"
                              }`}>
                                {optionLetters[optIndex]}
                              </span>
                              <Input
                                value={option}
                                onChange={(e) => updateOption(step.id, optIndex, e.target.value)}
                                placeholder={`Opção ${optionLetters[optIndex]}`}
                                className="flex-1 bg-mn-surface-alt border-mn-border-light"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateStep(step.id, {
                                    correctOption: step.correctOption === optIndex ? null : optIndex,
                                  })
                                }
                                className={`px-2 py-1 text-xs rounded border transition-colors ${
                                  step.correctOption === optIndex
                                    ? "border-green-500 bg-green-100 text-green-700"
                                    : "border-mn-border-light hover:border-green-500 text-mn-muted"
                                }`}
                              >
                                {step.correctOption === optIndex ? "✓ Correta" : "Marcar correta"}
                              </button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => removeOption(step.id, optIndex)}
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </Button>
                            </div>
                          ))}
                          {step.options.length === 0 && (
                            <p className="text-sm text-mn-muted">
                              Clique em "Adicionar" para criar opções de resposta (A, B, C...)
                            </p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Feedback - estilo Dr. Axon */}
                    {step.type === "QUESTION" && (
                      <div className="border border-mn-border-light rounded-lg p-4 space-y-4 bg-mn-surface-alt/50">
                        <h5 className="font-medium text-mn-text flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-yellow-500" />
                          Feedback (Pop-up Dr. Axon)
                        </h5>
                        <div>
                          <label className="block text-sm font-medium text-mn-text mb-1.5">
                            Explicação da resposta correta
                          </label>
                          <Textarea
                            value={step.feedbackCorrect}
                            onChange={(e) => updateStep(step.id, { feedbackCorrect: e.target.value })}
                            placeholder="Ex: A triagem inicial deve incluir medição da pressão arterial..."
                            className="bg-mn-surface border-mn-border-light"
                            rows={2}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-mn-text mb-1.5">
                            Por que as outras estão erradas
                          </label>
                          <Textarea
                            value={step.feedbackWrong}
                            onChange={(e) => updateStep(step.id, { feedbackWrong: e.target.value })}
                            placeholder="Ex: Prescrever analgésico e liberar sem avaliar pressão e outros sinais vitais pode mascarar uma emergência..."
                            className="bg-mn-surface border-mn-border-light"
                            rows={2}
                          />
                        </div>
                      </div>
                    )}

                    {/* Botões Prévia e Pronto */}
                    <div className="flex justify-end gap-2 pt-4 border-t border-mn-border-light">
                      <Button 
                        variant="outline"
                        onClick={() => setSingleStepPreview(step)}
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Prévia
                      </Button>
                      <Button 
                        onClick={() => markStepDone(step.id)}
                        className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Pronto
                      </Button>
                    </div>
                  </div>
                  )}
                </div>
              )})}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Resultado Final - aparece após clicar em "Criei todas telas" */}
      {stepsFinished && (
        <Card className="bg-mn-surface border-mn-border border-green-500/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <CheckCircle2 className="w-5 h-5" />
              Resultado Final
            </CardTitle>
            <p className="text-sm text-mn-muted mt-1">
              Configure o que o aluno verá ao completar o caso com sucesso
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Título e Subtítulo */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-mn-text mb-1.5">
                  Título
                </label>
                <Input
                  value={result.title}
                  onChange={(e) => setResult({ ...result, title: e.target.value })}
                  placeholder="Caso Concluído"
                  className="bg-mn-surface-alt border-mn-border-light"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-mn-text mb-1.5">
                  XP Ganho
                </label>
                <Input
                  type="number"
                  value={result.xpGained}
                  onChange={(e) => setResult({ ...result, xpGained: parseInt(e.target.value) || 0 })}
                  placeholder="15"
                  className="bg-mn-surface-alt border-mn-border-light w-32"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-mn-text mb-1.5">
                Subtítulo
              </label>
              <Input
                value={result.subtitle}
                onChange={(e) => setResult({ ...result, subtitle: e.target.value })}
                placeholder="Você finalizou o atendimento do paciente com sucesso."
                className="bg-mn-surface-alt border-mn-border-light"
              />
            </div>

            {/* Resumo do Desempenho */}
            <div className="border border-mn-border-light rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium text-mn-text flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Resumo do Desempenho
                </h4>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newItem: PerformanceItem = {
                      id: Date.now().toString(),
                      icon: "circle-check",
                      text: "",
                    }
                    setResult({
                      ...result,
                      performanceItems: [...result.performanceItems, newItem],
                    })
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Item
                </Button>
              </div>

              <div className="space-y-3">
                {result.performanceItems.map((item, index) => {
                  const IconComponent = availableIcons.find(ic => ic.value === item.icon)?.icon || CircleCheck
                  return (
                    <div key={item.id} className="flex items-center gap-3 p-3 bg-mn-surface-alt rounded-lg">
                      <Select
                        value={item.icon}
                        onValueChange={(value) => {
                          const updated = [...result.performanceItems]
                          updated[index] = { ...item, icon: value }
                          setResult({ ...result, performanceItems: updated })
                        }}
                      >
                        <SelectTrigger className="w-[140px] bg-mn-surface border-mn-border-light">
                          <SelectValue>
                            <span className="flex items-center gap-2">
                              <IconComponent className="w-4 h-4" />
                              {availableIcons.find(ic => ic.value === item.icon)?.label || "Ícone"}
                            </span>
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          {availableIcons.map((ic) => {
                            const Icon = ic.icon
                            return (
                              <SelectItem key={ic.value} value={ic.value}>
                                <span className="flex items-center gap-2">
                                  <Icon className="w-4 h-4" />
                                  {ic.label}
                                </span>
                              </SelectItem>
                            )
                          })}
                        </SelectContent>
                      </Select>
                      <Input
                        value={item.text}
                        onChange={(e) => {
                          const updated = [...result.performanceItems]
                          updated[index] = { ...item, text: e.target.value }
                          setResult({ ...result, performanceItems: updated })
                        }}
                        placeholder="Ex: Atendimento completo"
                        className="flex-1 bg-mn-surface border-mn-border-light"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setResult({
                            ...result,
                            performanceItems: result.performanceItems.filter(p => p.id !== item.id),
                          })
                        }}
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  )
                })}

                {result.performanceItems.length === 0 && (
                  <p className="text-sm text-mn-muted text-center py-4">
                    Adicione itens para o resumo de desempenho
                  </p>
                )}
              </div>
            </div>

            {/* Botão de Finalizar */}
            <div className="pt-4 border-t border-mn-border-light">
              <Button
                onClick={handleFinishCase}
                disabled={isSubmitting}
                className="w-full bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface h-12 text-base font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-5 h-5 mr-2" />
                    Finalizar Caso Clínico
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Delete Step Confirmation */}
      <AlertDialog open={!!stepToDelete} onOpenChange={(open) => !open && setStepToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir tela?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta tela? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => stepToDelete && removeStep(stepToDelete)}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Change Step Type Confirmation */}
      <AlertDialog open={!!stepTypeChange} onOpenChange={(open) => !open && setStepTypeChange(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mudar tipo da tela?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta tela já possui conteúdo preenchido. Ao mudar o tipo, todo o conteúdo será apagado e você começará do zero. Deseja continuar?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => stepTypeChange && confirmChangeStepType(stepTypeChange.stepId, stepTypeChange.newType)}
              className="bg-yellow-600 hover:bg-yellow-700"
            >
              Mudar e Limpar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="bg-mn-green-900 border-none max-w-md max-h-[90vh] overflow-y-auto p-0">
          {/* Header */}
          <div className="p-4 border-b border-mn-surface/10">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-mn-surface">Simulação de Atendimento</h3>
              <div className="flex items-center gap-2">
                {Array.from({ length: form.lives }).map((_, i) => (
                  <span key={i} className={`text-lg ${i < previewLives ? "text-red-500" : "text-mn-surface/30"}`}>❤️</span>
                ))}
                <span className="text-mn-surface/70 text-sm">Vidas: {previewLives}</span>
              </div>
            </div>
            <p className="text-mn-surface/70 text-sm">{patient.name || "Paciente"}, {patient.age || "—"}</p>
          </div>

          {/* Patient Info Card (first screen) */}
          {currentPreviewStep === 0 && (
            <div className="bg-mn-surface m-4 rounded-xl overflow-hidden">
              <div className="bg-mn-green-900 px-4 py-2">
                <span className="text-mn-surface text-sm font-medium">Informações do Paciente</span>
              </div>
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-3">
                  {patient.photo ? (
                    <img 
                      src={patient.photo} 
                      alt="Foto do paciente" 
                      className="w-12 h-12 rounded-full object-cover border-2 border-mn-border-light"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-mn-surface-alt flex items-center justify-center">
                      <User className="w-6 h-6 text-mn-muted" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-mn-text">{patient.name || "Paciente"}, {patient.age || "—"}</p>
                  </div>
                </div>
                {patient.symptom && (
                  <div>
                    <p className="text-xs text-mn-muted uppercase tracking-wide mb-1">Sintoma</p>
                    <p className="text-sm text-mn-text">{patient.symptom}</p>
                  </div>
                )}
                {patient.history && (
                  <div>
                    <p className="text-xs text-mn-muted uppercase tracking-wide mb-1">Histórico prévio</p>
                    <p className="text-sm text-mn-text">{patient.history}</p>
                  </div>
                )}
                {patient.medication && (
                  <div>
                    <p className="text-xs text-mn-muted uppercase tracking-wide mb-1">Medicação usual</p>
                    <p className="text-sm text-mn-text">{patient.medication}</p>
                  </div>
                )}
              </div>
              <div className="p-4 border-t border-mn-border-light">
                <Button 
                  onClick={() => setCurrentPreviewStep(1)} 
                  className="w-full bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                  disabled={steps.length === 0}
                >
                  Iniciar Atendimento
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Steps */}
          {currentPreviewStep > 0 && steps[currentPreviewStep - 1] && (
            <div className="bg-mn-surface m-4 rounded-xl overflow-hidden">
              {/* Título da Tela */}
              {steps[currentPreviewStep - 1].showContent && steps[currentPreviewStep - 1].content && (
                <div className="p-4 border-b border-mn-border-light text-center">
                  <h3 className="font-bold text-lg text-mn-text">{steps[currentPreviewStep - 1].content}</h3>
                </div>
              )}
              
              {/* Pergunta */}
              {steps[currentPreviewStep - 1].type === "QUESTION" && (
                <div className="p-4 space-y-4">
                  {steps[currentPreviewStep - 1].question && (
                    <p className="text-mn-muted text-sm text-center">{steps[currentPreviewStep - 1].question}</p>
                  )}
                  
                  {/* Opções com letras A, B, C */}
                  <div className="space-y-2">
                    {steps[currentPreviewStep - 1].options.map((opt, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelectedOption(i)}
                        disabled={selectedOption !== null}
                        className={`w-full p-3 text-left rounded-lg border text-sm transition-all flex items-center gap-3 ${
                          selectedOption === i
                            ? selectedOption === steps[currentPreviewStep - 1].correctOption
                              ? "bg-green-100 border-green-500"
                              : "bg-red-100 border-red-500"
                            : selectedOption !== null && i === steps[currentPreviewStep - 1].correctOption
                              ? "bg-green-50 border-green-300"
                              : "bg-mn-surface border-mn-border-light hover:border-mn-green-800"
                        }`}
                      >
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                          selectedOption === i
                            ? selectedOption === steps[currentPreviewStep - 1].correctOption
                              ? "bg-green-500 text-white"
                              : "bg-red-500 text-white"
                            : selectedOption !== null && i === steps[currentPreviewStep - 1].correctOption
                              ? "bg-green-500 text-white"
                              : "bg-mn-green-900 text-white"
                        }`}>
                          {optionLetters[i]}
                        </span>
                        <span className={`${
                          selectedOption === i
                            ? selectedOption === steps[currentPreviewStep - 1].correctOption
                              ? "text-green-800"
                              : "text-red-800"
                            : "text-mn-text"
                        }`}>
                          {opt}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Pop-up Feedback Dr. Axon */}
              {selectedOption !== null && (steps[currentPreviewStep - 1].feedbackCorrect || steps[currentPreviewStep - 1].feedbackWrong) && (
                <div className="m-4 border border-mn-border-light rounded-xl overflow-hidden bg-mn-surface shadow-lg">
                  <div className="p-4 space-y-3">
                    <div className="flex items-center gap-2 text-yellow-600">
                      <AlertTriangle className="w-5 h-5" />
                      <span className="font-semibold">Dr. Axon</span>
                    </div>
                    <div className={`p-2 rounded text-sm ${selectedOption === steps[currentPreviewStep - 1].correctOption ? "bg-green-100 text-green-800" : "bg-green-50 text-green-700"}`}>
                      <p className="font-semibold">
                        A resposta correta é: {optionLetters[steps[currentPreviewStep - 1].correctOption!]} - {steps[currentPreviewStep - 1].options[steps[currentPreviewStep - 1].correctOption!]}
                      </p>
                    </div>
                    {steps[currentPreviewStep - 1].feedbackCorrect && (
                      <p className="text-sm text-mn-text">{steps[currentPreviewStep - 1].feedbackCorrect}</p>
                    )}
                    {selectedOption !== steps[currentPreviewStep - 1].correctOption && steps[currentPreviewStep - 1].feedbackWrong && (
                      <div className="text-sm text-mn-muted border-t border-mn-border-light pt-3 mt-3">
                        <p className="font-medium text-red-600 mb-1">Por que está errado:</p>
                        <p>{steps[currentPreviewStep - 1].feedbackWrong}</p>
                      </div>
                    )}
                  </div>
                  <div className="p-3 border-t border-mn-border-light flex justify-end">
                    <Button 
                      size="sm" 
                      onClick={() => {
                        if (currentPreviewStep < steps.length) {
                          nextPreviewStep()
                        } else {
                          setPreviewOpen(false)
                        }
                      }}
                      className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                    >
                      Prosseguir
                    </Button>
                  </div>
                </div>
              )}

              {/* Tela de Informação */}
              {steps[currentPreviewStep - 1].type === "INFO" && (
                <div className="p-4 space-y-4">
                  {/* Título */}
                  {steps[currentPreviewStep - 1].title && (
                    <h3 className="font-bold text-lg text-mn-text">{steps[currentPreviewStep - 1].title}</h3>
                  )}
                  
                  {/* Conteúdo (texto corrido) */}
                  {steps[currentPreviewStep - 1].showContent && steps[currentPreviewStep - 1].content && (
                    <p className="text-mn-muted text-sm whitespace-pre-wrap">{steps[currentPreviewStep - 1].content}</p>
                  )}

                  {/* Itens com ícones (pontuação) */}
                  {steps[currentPreviewStep - 1].showInfoItems && steps[currentPreviewStep - 1].infoItems.length > 0 && (
                    <div className="space-y-2">
                      {steps[currentPreviewStep - 1].infoItems.map((item) => {
                        const IconComponent = availableIcons.find(ic => ic.value === item.icon)?.icon || CircleCheck
                        return (
                          <div key={item.id} className="flex items-center gap-3 p-3 bg-mn-surface-alt rounded-lg">
                            <div className="w-8 h-8 rounded-full bg-mn-green-900 flex items-center justify-center">
                              <IconComponent className="w-4 h-4 text-mn-surface" />
                            </div>
                            <span className="text-mn-text text-sm">{item.text}</span>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}


              {/* Botões de navegação (quando não é pergunta ou ainda não respondeu) */}
              {steps[currentPreviewStep - 1].type !== "QUESTION" || selectedOption === null ? (
                <div className="flex justify-between p-4 border-t border-mn-border-light">
                  <Button variant="outline" onClick={() => setPreviewOpen(false)}>Fechar</Button>
                  {steps[currentPreviewStep - 1].type !== "QUESTION" && (
                    <Button onClick={nextPreviewStep} className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface">
                      Próximo
                      <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              ) : null}
            </div>
          )}

          {/* Tela de Resultado Final */}
          {currentPreviewStep > steps.length && (
            <div className="m-4 space-y-3">
              {/* Header com Título */}
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-mn-surface/20 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-10 h-10 text-mn-surface" />
                </div>
                <h3 className="font-bold text-xl text-mn-surface">{result.title || "Caso Concluído"}</h3>
                <p className="text-mn-surface/80 text-sm mt-1">{result.subtitle || "Você finalizou o atendimento do paciente com sucesso."}</p>
              </div>

              {/* Card de Dados do Paciente */}
              <div className="bg-mn-surface/10 rounded-xl p-4">
                <div className="flex items-center gap-3">
                  {patient.photo ? (
                    <img 
                      src={patient.photo} 
                      alt="Foto do paciente" 
                      className="w-12 h-12 rounded-full object-cover border-2 border-mn-surface/30"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-mn-surface/20 flex items-center justify-center">
                      <User className="w-6 h-6 text-mn-surface" />
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-mn-surface">{patient.name || "João Silva"}</p>
                    <p className="text-mn-surface/70 text-sm">{patient.age || "52"} anos</p>
                  </div>
                </div>
              </div>

              {/* Card Progresso na Carreira */}
              <div className="bg-mn-surface/10 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Target className="w-5 h-5 text-mn-surface" />
                  <span className="font-semibold text-mn-surface">Progresso na Carreira</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-mn-surface/80">XP Ganho</span>
                  <span className="flex items-center gap-1 bg-yellow-500/20 text-yellow-300 px-3 py-1 rounded-full text-sm font-semibold">
                    <Star className="w-4 h-4" />
                    +{result.xpGained} pts
                  </span>
                </div>
              </div>

              {/* Card Resumo do Desempenho */}
              <div className="bg-mn-surface/10 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-5 h-5 text-mn-surface" />
                  <span className="font-semibold text-mn-surface">Resumo do desempenho</span>
                </div>
                <div className="space-y-2">
                  {result.performanceItems.map((item) => {
                    const IconComponent = availableIcons.find(ic => ic.value === item.icon)?.icon || CircleCheck
                    return (
                      <div key={item.id} className="flex items-center gap-3 py-2">
                        <div className="w-8 h-8 rounded-full bg-mn-surface/20 flex items-center justify-center">
                          <IconComponent className="w-4 h-4 text-mn-surface" />
                        </div>
                        <span className="text-mn-surface">{item.text}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Botão Concluir */}
              <Button onClick={() => setPreviewOpen(false)} className="w-full bg-mn-surface text-mn-green-900 hover:bg-mn-surface/90 font-semibold">
                Concluir
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Dialog de Prévia de Uma Única Tela */}
      <Dialog open={!!singleStepPreview} onOpenChange={(open) => { if (!open) { setSingleStepPreview(null); setPreviewSelectedOption(null); } }}>
        <DialogContent className="bg-mn-green-900 border-none max-w-md max-h-[90vh] overflow-y-auto p-0">
          <DialogHeader className="p-4 border-b border-mn-surface/10">
            <DialogTitle className="text-mn-surface">Prévia da Tela</DialogTitle>
          </DialogHeader>
          
          {singleStepPreview && (
            <div className="m-4 space-y-3">
              {/* Card de Informações do Paciente */}
              <div className="bg-mn-surface rounded-xl overflow-hidden">
                <div className="bg-mn-green-900 px-4 py-2">
                  <span className="text-mn-surface text-sm font-medium">Informações do Paciente</span>
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    {patient.photo ? (
                      <img 
                        src={patient.photo} 
                        alt="Foto do paciente" 
                        className="w-12 h-12 rounded-full object-cover border-2 border-mn-border-light"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-mn-surface-alt flex items-center justify-center">
                        <User className="w-6 h-6 text-mn-muted" />
                      </div>
                    )}
                    <p className="font-semibold text-mn-text">
                      {patient.name || "Nome do Paciente"}, {patient.age || "Idade"}
                    </p>
                  </div>
                  {patient.symptom && (
                    <div className="border border-mn-border-light rounded-lg p-3">
                      <p className="text-xs text-mn-muted uppercase tracking-wide mb-1">Sintoma</p>
                      <p className="text-sm text-mn-text">{patient.symptom}</p>
                    </div>
                  )}
                  {patient.history && (
                    <div className="border border-mn-border-light rounded-lg p-3">
                      <p className="text-xs text-mn-muted uppercase tracking-wide mb-1">Histórico prévio</p>
                      <p className="text-sm text-mn-text">{patient.history}</p>
                    </div>
                  )}
                  {patient.medication && (
                    <div className="border border-mn-border-light rounded-lg p-3">
                      <p className="text-xs text-mn-muted uppercase tracking-wide mb-1">Medicação usual</p>
                      <p className="text-sm text-mn-text">{patient.medication}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Conteúdo da Tela */}
              <div className="bg-mn-surface rounded-xl overflow-hidden">
                {/* Tela de Informação */}
                {singleStepPreview.type === "INFO" && (
                  <div className="p-4 space-y-4">
                    {/* Título */}
                    {singleStepPreview.title && (
                      <h3 className="font-bold text-lg text-mn-text">{singleStepPreview.title}</h3>
                    )}
                    
                    {/* Conteúdo (texto corrido) */}
                    {singleStepPreview.showContent && singleStepPreview.content && (
                      <p className="text-mn-muted text-sm whitespace-pre-wrap">{singleStepPreview.content}</p>
                    )}

                    {/* Itens com ícones (pontuação) */}
                    {singleStepPreview.showInfoItems && singleStepPreview.infoItems.length > 0 && (
                      <div className="space-y-2">
                        {singleStepPreview.infoItems.map((item) => {
                          const IconComponent = availableIcons.find(ic => ic.value === item.icon)?.icon || CircleCheck
                          return (
                            <div key={item.id} className="flex items-center gap-3 p-3 bg-mn-surface-alt rounded-lg">
                              <div className="w-8 h-8 rounded-full bg-mn-green-900 flex items-center justify-center">
                                <IconComponent className="w-4 h-4 text-mn-surface" />
                              </div>
                              <span className="text-mn-text text-sm">{item.text}</span>
                            </div>
                          )
                        })}
                      </div>
                    )}
                    
                    {/* Estado vazio */}
                    {!singleStepPreview.title && !singleStepPreview.showContent && !singleStepPreview.showInfoItems && (
                      <p className="text-mn-muted text-sm text-center py-8">Preencha o título e/ou conteúdo para visualizar</p>
                    )}
                  </div>
                )}

                {/* Tela de Pergunta */}
                {singleStepPreview.type === "QUESTION" && (
                  <>
                    {/* Título da Tela */}
                    {singleStepPreview.showContent && singleStepPreview.content && (
                      <div className="p-4 border-b border-mn-border-light text-center">
                        <h3 className="font-bold text-lg text-mn-text">{singleStepPreview.content}</h3>
                      </div>
                    )}
                  
                    <div className="p-4 space-y-4">
                      {singleStepPreview.question ? (
                        <p className="text-mn-muted text-sm text-center">{singleStepPreview.question}</p>
                      ) : (
                        <p className="text-mn-muted text-sm text-center">Preencha a pergunta</p>
                      )}
                      
                      {/* Opções com letras A, B, C - Clicáveis */}
                      <div className="space-y-2">
                        {singleStepPreview.options.map((opt, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setPreviewSelectedOption(i)}
                            disabled={previewSelectedOption !== null}
                            className={`w-full p-3 rounded-lg border text-sm flex items-center gap-3 text-left transition-all ${
                              previewSelectedOption === i
                                ? previewSelectedOption === singleStepPreview.correctOption
                                  ? "bg-green-100 border-green-500"
                                  : "bg-red-100 border-red-500"
                                : previewSelectedOption !== null && i === singleStepPreview.correctOption
                                  ? "bg-green-50 border-green-300"
                                  : "bg-mn-surface border-mn-border-light hover:border-mn-green-800"
                            }`}
                          >
                            <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                              previewSelectedOption === i
                                ? previewSelectedOption === singleStepPreview.correctOption
                                  ? "bg-green-500 text-white"
                                  : "bg-red-500 text-white"
                                : previewSelectedOption !== null && i === singleStepPreview.correctOption
                                  ? "bg-green-500 text-white"
                                  : "bg-mn-green-900 text-white"
                            }`}>
                              {optionLetters[i]}
                            </span>
                            <span className={`${
                              previewSelectedOption === i
                                ? previewSelectedOption === singleStepPreview.correctOption
                                  ? "text-green-800"
                                  : "text-red-800"
                                : "text-mn-text"
                            }`}>
                              {opt || `Opção ${optionLetters[i]} (vazia)`}
                            </span>
                          </button>
                        ))}
                        {singleStepPreview.options.length === 0 && (
                          <p className="text-mn-muted text-sm text-center py-4">Adicione opções de resposta</p>
                        )}
                      </div>
                    </div>

                    {/* Pop-up Feedback Dr. Axon */}
                    {previewSelectedOption !== null && (
                      <div className="m-4 border border-mn-border-light rounded-xl overflow-hidden bg-mn-surface shadow-lg">
                        <div className="p-4 space-y-3">
                          <div className="flex items-center gap-2 text-yellow-600">
                            <AlertTriangle className="w-5 h-5" />
                            <span className="font-semibold">Dr. Axon</span>
                          </div>
                          <div className={`p-2 rounded text-sm ${previewSelectedOption === singleStepPreview.correctOption ? "bg-green-100 text-green-800" : "bg-green-50 text-green-700"}`}>
                            <p className="font-semibold">
                              A resposta correta é: {optionLetters[singleStepPreview.correctOption!]} - {singleStepPreview.options[singleStepPreview.correctOption!]}
                            </p>
                          </div>
                          {singleStepPreview.feedbackCorrect && (
                            <p className="text-sm text-mn-text">{singleStepPreview.feedbackCorrect}</p>
                          )}
                          {previewSelectedOption !== singleStepPreview.correctOption && singleStepPreview.feedbackWrong && (
                            <div className="text-sm text-mn-muted border-t border-mn-border-light pt-3 mt-3">
                              <p className="font-medium text-red-600 mb-1">Por que está errado:</p>
                              <p>{singleStepPreview.feedbackWrong}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}

                <div className="p-4 border-t border-mn-border-light">
                  <Button 
                    onClick={() => { setSingleStepPreview(null); setPreviewSelectedOption(null); }} 
                    className="w-full bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                  >
                    Fechar
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
