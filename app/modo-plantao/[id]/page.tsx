"use client"

import React, { useState } from "react"
import { useParams } from "next/navigation"
import { useStudyCategories } from "@/lib/categories"
import Link from "next/link"
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Play,
  ChevronRight,
  Clock,
  Send,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Heart,
  Activity,
  Thermometer,
  Loader2,
  CheckCircle2,
  Calendar,
  Star,
  Shield,
  Stethoscope,
  Pill,
  Syringe,
  Award,
  Target,
  TrendingUp,
  FileText,
  ClipboardCheck,
  BadgeCheck,
  CircleCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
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

// Tempo limite fixo: 3 minutos
const TIME_LIMIT = 180

// Ícones disponíveis para itens de informação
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

type InfoItem = {
  id: string
  icon: string
  text: string
}

// Tipo de tela do modo plantão
type PlantaoStep = {
  id: string
  // Cabeçalho (opcional) - como "RCP em andamento"
  header?: string
  // Situação - descrição do cenário
  situation: string
  // Sinais Vitais - cada um com valor e flag para mostrar
  vitals: {
    fc: { value: string; show: boolean }    // Frequência Cardíaca (pulso)
    fr: { value: string; show: boolean }    // Frequência Respiratória
    pa: { value: string; show: boolean }    // Pressão Arterial
    temp: { value: string; show: boolean }  // Temperatura Corporal
    spo2: { value: string; show: boolean }  // Saturação (extra)
    ritmo: { value: string; show: boolean } // Ritmo cardíaco (extra)
  }
  // Mostrar parâmetros adicionais?
  showParameters: boolean
  // Parâmetros adicionais (lista de itens com check)
  parameters: string[]
  // Informações adicionais - texto corrido
  showInfoText: boolean
  infoText: string
  // Informações adicionais - itens com ícones
  showInfoItems: boolean
  infoItems: InfoItem[]
  // Pergunta
  question: string
  // Opções de resposta
  options: string[]
  // Índice da opção correta (0-based)
  correctOption: number | null
  // Feedback após resposta
  feedback: string
}

export default function ModoPlantaoDetailPage() {
  const params = useParams()
  const { categories } = useStudyCategories()
  const id = Array.isArray(params.id) ? params.id[0] : params.id
  const isNew = id === "novo"

  const [form, setForm] = useState({
    title: isNew ? "" : "Parada Cardiorrespiratória",
    difficulty: isNew ? "intermediate" : "advanced",
    category: isNew ? (categories[0] ?? "Cardiologia") : "Emergência",
  })

  const [steps, setSteps] = useState<PlantaoStep[]>(
    isNew
      ? []
      : [
          {
            id: "1",
            header: "",
            situation: "Paciente de 65 anos, encontrado inconsciente na enfermaria. Sem pulso palpável. Monitor mostra assistolia.",
            vitals: {
              fc: { value: "0 bpm", show: true },
              fr: { value: "", show: false },
              pa: { value: "Indetectável", show: true },
              temp: { value: "", show: false },
              spo2: { value: "—", show: true },
              ritmo: { value: "Assistolia", show: true },
            },
            showParameters: false,
            parameters: [],
            showInfoText: false,
            infoText: "",
            showInfoItems: false,
            infoItems: [],
            question: "Qual sua primeira ação?",
            options: [
              "Iniciar RCP de alta qualidade imediatamente",
              "Intubar o paciente primeiro",
              "Administrar adrenalina IV",
              "Desfibrilar imediatamente",
            ],
            correctOption: 0,
            feedback: "Correto! Em assistolia, a prioridade é iniciar RCP de alta qualidade imediatamente.",
          },
          {
            id: "2",
            header: "RCP em andamento",
            situation: "",
            vitals: {
              fc: { value: "", show: false },
              fr: { value: "", show: false },
              pa: { value: "", show: false },
              temp: { value: "", show: false },
              spo2: { value: "", show: false },
              ritmo: { value: "", show: false },
            },
            showParameters: true,
            parameters: [
              "Compressões: 100-120/min",
              "Profundidade: 5-6 cm",
              "Recoil completo",
              "Mínimas interrupções",
            ],
            showInfoText: false,
            infoText: "",
            showInfoItems: false,
            infoItems: [],
            question: "Qual conduta deve ser associada agora?",
            options: [
              "Solicitar monitorização contínua e acesso venoso",
              "Pausar RCP para intubação",
              "Administrar choque",
              "Solicitar exames laboratoriais",
            ],
            correctOption: 0,
            feedback: "Correto! Deve-se obter acesso venoso e monitorização enquanto mantém RCP de qualidade.",
          },
        ]
  )

  const [previewOpen, setPreviewOpen] = useState(false)
  const [currentPreviewStep, setCurrentPreviewStep] = useState(0)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [expandedStep, setExpandedStep] = useState<string | null>(null)
  const [stepToDelete, setStepToDelete] = useState<string | null>(null)
  const [previewTimer, setPreviewTimer] = useState(TIME_LIMIT)
  const [previewRunning, setPreviewRunning] = useState(false)
  const [previewAnswers, setPreviewAnswers] = useState<(number | null)[]>([])
  const [previewFinished, setPreviewFinished] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const addStep = () => {
    const newStep: PlantaoStep = {
      id: Date.now().toString(),
      header: "",
      situation: "",
      vitals: {
        fc: { value: "", show: false },
        fr: { value: "", show: false },
        pa: { value: "", show: false },
        temp: { value: "", show: false },
        spo2: { value: "", show: false },
        ritmo: { value: "", show: false },
      },
      showParameters: false,
      parameters: [],
      showInfoText: false,
      infoText: "",
      showInfoItems: false,
      infoItems: [],
      question: "",
      options: ["", "", "", ""],
      correctOption: null,
      feedback: "",
    }
    setSteps([...steps, newStep])
    setExpandedStep(newStep.id)
  }

  const removeStep = (stepId: string) => {
    setSteps(steps.filter((s) => s.id !== stepId))
    setStepToDelete(null)
  }

  const updateStep = (stepId: string, updates: Partial<PlantaoStep>) => {
    setSteps(steps.map((s) => (s.id === stepId ? { ...s, ...updates } : s)))
  }

  const updateVital = (stepId: string, vital: keyof PlantaoStep["vitals"], value: string) => {
    setSteps(steps.map((s) => 
      s.id === stepId 
        ? { ...s, vitals: { ...s.vitals, [vital]: { ...s.vitals[vital], value } } } 
        : s
    ))
  }

  const toggleVitalShow = (stepId: string, vital: keyof PlantaoStep["vitals"], show: boolean) => {
    setSteps(steps.map((s) => 
      s.id === stepId 
        ? { ...s, vitals: { ...s.vitals, [vital]: { ...s.vitals[vital], show } } } 
        : s
    ))
  }

  const updateOption = (stepId: string, optionIndex: number, value: string) => {
    setSteps(steps.map((s) => {
      if (s.id === stepId) {
        const newOptions = [...s.options]
        newOptions[optionIndex] = value
        return { ...s, options: newOptions }
      }
      return s
    }))
  }

  const addOption = (stepId: string) => {
    setSteps(steps.map((s) => {
      if (s.id === stepId) {
        return { ...s, options: [...s.options, ""] }
      }
      return s
    }))
  }

  const removeOption = (stepId: string, optionIndex: number) => {
    setSteps(steps.map((s) => {
      if (s.id === stepId) {
        const newOptions = s.options.filter((_, i) => i !== optionIndex)
        const newCorrect = s.correctOption !== null 
          ? (optionIndex === s.correctOption ? null : optionIndex < s.correctOption ? s.correctOption - 1 : s.correctOption)
          : null
        return { ...s, options: newOptions, correctOption: newCorrect }
      }
      return s
    }))
  }

  const updateParameter = (stepId: string, paramIndex: number, value: string) => {
    setSteps(steps.map((s) => {
      if (s.id === stepId) {
        const newParams = [...s.parameters]
        newParams[paramIndex] = value
        return { ...s, parameters: newParams }
      }
      return s
    }))
  }

  const addParameter = (stepId: string) => {
    setSteps(steps.map((s) => {
      if (s.id === stepId) {
        return { ...s, parameters: [...s.parameters, ""] }
      }
      return s
    }))
  }

  const removeParameter = (stepId: string, paramIndex: number) => {
    setSteps(steps.map((s) => {
      if (s.id === stepId) {
        return { ...s, parameters: s.parameters.filter((_, i) => i !== paramIndex) }
      }
      return s
    }))
  }

  // Funções para gerenciar itens de informação com ícones
  const addInfoItem = (stepId: string) => {
    const newItem: InfoItem = {
      id: Date.now().toString(),
      icon: "circle-check",
      text: "",
    }
    setSteps(steps.map((s) => {
      if (s.id === stepId) {
        return { ...s, infoItems: [...s.infoItems, newItem] }
      }
      return s
    }))
  }

  const updateInfoItem = (stepId: string, itemId: string, updates: Partial<InfoItem>) => {
    setSteps(steps.map((s) => {
      if (s.id === stepId) {
        return {
          ...s,
          infoItems: s.infoItems.map((item) =>
            item.id === itemId ? { ...item, ...updates } : item
          ),
        }
      }
      return s
    }))
  }

  const removeInfoItem = (stepId: string, itemId: string) => {
    setSteps(steps.map((s) => {
      if (s.id === stepId) {
        return { ...s, infoItems: s.infoItems.filter((item) => item.id !== itemId) }
      }
      return s
    }))
  }

  const handleSave = () => {
    alert("Caso salvo como rascunho!")
  }

  const handleSubmitForReview = async () => {
    setIsSubmitting(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsSubmitting(false)
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
  }

  const startPreview = () => {
    setCurrentPreviewStep(0)
    setSelectedOption(null)
    setPreviewTimer(TIME_LIMIT)
    setPreviewRunning(true)
    setPreviewAnswers(steps.map(() => null))
    setPreviewFinished(false)
    setShowFeedback(false)
    setPreviewOpen(true)
  }

  const handleSelectOption = (optionIndex: number) => {
    if (showFeedback) return // Já respondeu
    setSelectedOption(optionIndex)
    setShowFeedback(true)
    
    // Salvar resposta
    const newAnswers = [...previewAnswers]
    newAnswers[currentPreviewStep] = optionIndex
    setPreviewAnswers(newAnswers)
  }

  const nextPreviewStep = () => {
    if (currentPreviewStep < steps.length - 1) {
      setCurrentPreviewStep(currentPreviewStep + 1)
      setSelectedOption(null)
      setShowFeedback(false)
    } else {
      // Finalizar caso
      setPreviewRunning(false)
      setPreviewFinished(true)
    }
  }

  const closePreview = () => {
    setPreviewOpen(false)
    setPreviewRunning(false)
  }

  // Timer effect
  React.useEffect(() => {
    let interval: NodeJS.Timeout
    if (previewOpen && previewRunning && previewTimer > 0) {
      interval = setInterval(() => {
        setPreviewTimer((prev) => {
          if (prev <= 1) {
            setPreviewRunning(false)
            setPreviewFinished(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [previewOpen, previewRunning, previewTimer])

  const formatTime = (seconds: number) => {
    const min = Math.floor(seconds / 60)
    const sec = seconds % 60
    return `${min}:${sec.toString().padStart(2, "0")}`
  }

  const hasAnyVitalToShow = (step: PlantaoStep) => {
    return (
      (step.vitals.fc.show && step.vitals.fc.value) ||
      (step.vitals.fr.show && step.vitals.fr.value) ||
      (step.vitals.pa.show && step.vitals.pa.value) ||
      (step.vitals.temp.show && step.vitals.temp.value) ||
      (step.vitals.spo2.show && step.vitals.spo2.value) ||
      (step.vitals.ritmo.show && step.vitals.ritmo.value)
    )
  }

  const getCorrectAnswersCount = () => {
    return previewAnswers.filter((answer, index) => answer === steps[index]?.correctOption).length
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/modo-plantao">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-mn-text">
              {isNew ? "Novo Caso - Modo Plantão" : "Editar Caso"}
            </h1>
            <p className="text-mn-muted">
              {isNew ? "Crie um caso clínico para decisão rápida" : form.title}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={startPreview} disabled={steps.length === 0}>
            <Play className="w-4 h-4 mr-2" />
            Preview
          </Button>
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

      {/* Case Info */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle>Dados do Caso</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Título do Caso</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ex: Parada Cardiorrespiratória"
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <Label>Categoria</Label>
              <Select
                value={form.category}
                onValueChange={(v) => setForm({ ...form, category: v })}
              >
                <SelectTrigger className="mt-1 bg-mn-surface-alt border-mn-border-light">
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
            </div>
            <div>
              <Label>Dificuldade</Label>
              <Select
                value={form.difficulty}
                onValueChange={(v) => setForm({ ...form, difficulty: v })}
              >
                <SelectTrigger className="mt-1 bg-mn-surface-alt border-mn-border-light">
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
          <div className="flex items-center gap-2 text-sm text-mn-muted bg-mn-surface-alt px-3 py-2 rounded-lg">
            <Clock className="w-4 h-4" />
            <span>Tempo limite: <strong className="text-mn-text">3 minutos</strong> (fixo para todos os casos)</span>
          </div>
        </CardContent>
      </Card>

      {/* Telas do Caso */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle>Telas do Caso ({steps.length})</CardTitle>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6">
                  <HelpCircle className="w-4 h-4 text-mn-muted" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-96" align="start">
                <div className="space-y-3">
                  <h4 className="font-semibold text-mn-text">Como criar as telas</h4>
                  <div className="space-y-2 text-sm text-mn-muted">
                    <p>Cada <strong className="text-mn-text">tela</strong> é uma etapa do caso que o usuário verá em sequência.</p>
                    <p><strong className="text-mn-text">Cabeçalho:</strong> Título opcional para a tela (ex: "RCP em andamento").</p>
                    <p><strong className="text-mn-text">Situação:</strong> Descreva o cenário clínico.</p>
                    <p><strong className="text-mn-text">Sinais Vitais:</strong> PA, FC, SpO2, Ritmo - deixe vazio se não aplicável.</p>
                    <p><strong className="text-mn-text">Parâmetros:</strong> Lista de informações com ícone de check.</p>
                    <p><strong className="text-mn-text">Pergunta:</strong> A decisão que o usuário deve tomar.</p>
                    <p><strong className="text-mn-text">Opções:</strong> Alternativas de resposta - marque a correta!</p>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <Button variant="outline" size="sm" onClick={addStep}>
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Tela
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {steps.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-mn-border-light rounded-lg">
                <Clock className="w-12 h-12 text-mn-muted mx-auto mb-3" />
                <p className="text-mn-muted mb-4">
                  Nenhuma tela criada. Clique em "Adicionar Tela" para começar.
                </p>
                <Button variant="outline" onClick={addStep}>
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Primeira Tela
                </Button>
              </div>
            ) : (
              steps.map((step, index) => (
                <div
                  key={step.id}
                  className="bg-mn-surface-alt rounded-lg border border-mn-border-light overflow-hidden"
                >
                  {/* Step Header */}
                  <div className="flex items-center gap-3 p-4 cursor-pointer" onClick={() => setExpandedStep(expandedStep === step.id ? null : step.id)}>
                    <span className="flex items-center justify-center w-8 h-8 rounded-full bg-mn-green-900 text-mn-surface text-sm font-bold">
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-mn-text">
                        {step.header || step.situation?.substring(0, 50) || "Tela " + (index + 1)}
                        {step.situation && step.situation.length > 50 && "..."}
                      </p>
                      <p className="text-sm text-mn-muted">
                        {step.question || "Sem pergunta definida"}
                      </p>
                    </div>
                    {step.correctOption !== null && (
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Resposta definida
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => { e.stopPropagation(); setExpandedStep(expandedStep === step.id ? null : step.id) }}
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
                      onClick={(e) => { e.stopPropagation(); setStepToDelete(step.id) }}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>

                  {/* Step Content (expanded) */}
                  {expandedStep === step.id && (
                    <div className="px-4 pb-4 pt-0 border-t border-mn-border-light space-y-6">
                      {/* Cabeçalho */}
                      <div className="pt-4">
                        <Label>Cabeçalho (opcional)</Label>
                        <Input
                          value={step.header || ""}
                          onChange={(e) => updateStep(step.id, { header: e.target.value })}
                          placeholder="Ex: RCP em andamento"
                          className="mt-1 bg-mn-surface border-mn-border-light"
                        />
                        <p className="text-xs text-mn-muted mt-1">Aparece destacado no topo do card</p>
                      </div>

                      {/* Situação */}
                      <div>
                        <Label>Situação</Label>
                        <Textarea
                          value={step.situation}
                          onChange={(e) => updateStep(step.id, { situation: e.target.value })}
                          placeholder="Ex: Paciente de 65 anos, encontrado inconsciente na enfermaria. Sem pulso palpável."
                          className="mt-1 bg-mn-surface border-mn-border-light"
                          rows={3}
                        />
                      </div>

                      {/* Sinais Vitais */}
                      <div className="space-y-3">
                        <Label className="flex items-center gap-2">
                          <Activity className="w-4 h-4" />
                          Sinais Vitais
                        </Label>
                        <p className="text-xs text-mn-muted">Ative os sinais que deseja mostrar nesta tela</p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 bg-mn-surface rounded-lg border border-mn-border-light">
                          {/* Frequência Cardíaca (Pulso) */}
                          <div className="flex items-center gap-3 p-2 rounded-lg border border-mn-border-light bg-mn-surface-alt">
                            <Switch
                              checked={step.vitals.fc.show}
                              onCheckedChange={(checked) => toggleVitalShow(step.id, "fc", checked)}
                            />
                            <div className="flex-1">
                              <Label className="text-xs text-mn-muted">Frequência Cardíaca (Pulso)</Label>
                              <Input
                                value={step.vitals.fc.value}
                                onChange={(e) => updateVital(step.id, "fc", e.target.value)}
                                placeholder="Ex: 80 bpm"
                                disabled={!step.vitals.fc.show}
                                className="mt-1 bg-mn-surface border-mn-border-light disabled:opacity-50"
                              />
                            </div>
                          </div>
                          {/* Frequência Respiratória */}
                          <div className="flex items-center gap-3 p-2 rounded-lg border border-mn-border-light bg-mn-surface-alt">
                            <Switch
                              checked={step.vitals.fr.show}
                              onCheckedChange={(checked) => toggleVitalShow(step.id, "fr", checked)}
                            />
                            <div className="flex-1">
                              <Label className="text-xs text-mn-muted">Frequência Respiratória</Label>
                              <Input
                                value={step.vitals.fr.value}
                                onChange={(e) => updateVital(step.id, "fr", e.target.value)}
                                placeholder="Ex: 16 irpm"
                                disabled={!step.vitals.fr.show}
                                className="mt-1 bg-mn-surface border-mn-border-light disabled:opacity-50"
                              />
                            </div>
                          </div>
                          {/* Pressão Arterial */}
                          <div className="flex items-center gap-3 p-2 rounded-lg border border-mn-border-light bg-mn-surface-alt">
                            <Switch
                              checked={step.vitals.pa.show}
                              onCheckedChange={(checked) => toggleVitalShow(step.id, "pa", checked)}
                            />
                            <div className="flex-1">
                              <Label className="text-xs text-mn-muted">Pressão Arterial</Label>
                              <Input
                                value={step.vitals.pa.value}
                                onChange={(e) => updateVital(step.id, "pa", e.target.value)}
                                placeholder="Ex: 120/80 mmHg"
                                disabled={!step.vitals.pa.show}
                                className="mt-1 bg-mn-surface border-mn-border-light disabled:opacity-50"
                              />
                            </div>
                          </div>
                          {/* Temperatura Corporal */}
                          <div className="flex items-center gap-3 p-2 rounded-lg border border-mn-border-light bg-mn-surface-alt">
                            <Switch
                              checked={step.vitals.temp.show}
                              onCheckedChange={(checked) => toggleVitalShow(step.id, "temp", checked)}
                            />
                            <div className="flex-1">
                              <Label className="text-xs text-mn-muted">Temperatura Corporal</Label>
                              <Input
                                value={step.vitals.temp.value}
                                onChange={(e) => updateVital(step.id, "temp", e.target.value)}
                                placeholder="Ex: 36.5°C"
                                disabled={!step.vitals.temp.show}
                                className="mt-1 bg-mn-surface border-mn-border-light disabled:opacity-50"
                              />
                            </div>
                          </div>
                          {/* SpO2 (Saturação) */}
                          <div className="flex items-center gap-3 p-2 rounded-lg border border-mn-border-light bg-mn-surface-alt">
                            <Switch
                              checked={step.vitals.spo2.show}
                              onCheckedChange={(checked) => toggleVitalShow(step.id, "spo2", checked)}
                            />
                            <div className="flex-1">
                              <Label className="text-xs text-mn-muted">SpO2 (Saturação)</Label>
                              <Input
                                value={step.vitals.spo2.value}
                                onChange={(e) => updateVital(step.id, "spo2", e.target.value)}
                                placeholder="Ex: 98%"
                                disabled={!step.vitals.spo2.show}
                                className="mt-1 bg-mn-surface border-mn-border-light disabled:opacity-50"
                              />
                            </div>
                          </div>
                          {/* Ritmo Cardíaco */}
                          <div className="flex items-center gap-3 p-2 rounded-lg border border-mn-border-light bg-mn-surface-alt">
                            <Switch
                              checked={step.vitals.ritmo.show}
                              onCheckedChange={(checked) => toggleVitalShow(step.id, "ritmo", checked)}
                            />
                            <div className="flex-1">
                              <Label className="text-xs text-mn-muted">Ritmo Cardíaco</Label>
                              <Input
                                value={step.vitals.ritmo.value}
                                onChange={(e) => updateVital(step.id, "ritmo", e.target.value)}
                                placeholder="Ex: Sinusal"
                                disabled={!step.vitals.ritmo.show}
                                className="mt-1 bg-mn-surface border-mn-border-light disabled:opacity-50"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Parâmetros */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4" />
                            Parâmetros Adicionais
                          </Label>
                          <Switch
                            checked={step.showParameters}
                            onCheckedChange={(checked) => updateStep(step.id, { showParameters: checked })}
                          />
                        </div>
                        {step.showParameters && (
                          <div className="p-3 bg-mn-surface rounded-lg border border-mn-border-light space-y-2">
                            {step.parameters.map((param, paramIndex) => (
                              <div key={paramIndex} className="flex items-center gap-2">
                                <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
                                <Input
                                  value={param}
                                  onChange={(e) => updateParameter(step.id, paramIndex, e.target.value)}
                                  placeholder="Ex: Compressões: 100-120/min"
                                  className="bg-mn-surface-alt border-mn-border-light"
                                />
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="shrink-0"
                                  onClick={() => removeParameter(step.id, paramIndex)}
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                              </div>
                            ))}
                            <Button variant="outline" size="sm" onClick={() => addParameter(step.id)} className="w-full">
                              <Plus className="w-4 h-4 mr-1" />
                              Adicionar Parâmetro
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Informação - Texto Corrido */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            Texto Corrido
                          </Label>
                          <Switch
                            checked={step.showInfoText}
                            onCheckedChange={(checked) => updateStep(step.id, { showInfoText: checked })}
                          />
                        </div>
                        {step.showInfoText && (
                          <Textarea
                            value={step.infoText}
                            onChange={(e) => updateStep(step.id, { infoText: e.target.value })}
                            placeholder="Descreva informações adicionais, observações, resultados..."
                            className="bg-mn-surface border-mn-border-light"
                            rows={3}
                          />
                        )}
                      </div>

                      {/* Informação - Itens com Ícones */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="flex items-center gap-2">
                            <CircleCheck className="w-4 h-4" />
                            Pontuação com Ícones
                          </Label>
                          <Switch
                            checked={step.showInfoItems}
                            onCheckedChange={(checked) => updateStep(step.id, { showInfoItems: checked })}
                          />
                        </div>
                        {step.showInfoItems && (
                          <div className="p-3 bg-mn-surface rounded-lg border border-mn-border-light space-y-3">
                            {step.infoItems.map((item) => {
                              const IconComponent = availableIcons.find(ic => ic.value === item.icon)?.icon || CircleCheck
                              return (
                                <div key={item.id} className="flex items-center gap-3">
                                  <Select
                                    value={item.icon}
                                    onValueChange={(value) => updateInfoItem(step.id, item.id, { icon: value })}
                                  >
                                    <SelectTrigger className="w-[130px] bg-mn-surface-alt border-mn-border-light">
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
                                    placeholder="Ex: Paciente estabilizado"
                                    className="flex-1 bg-mn-surface-alt border-mn-border-light"
                                  />
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="shrink-0"
                                    onClick={() => removeInfoItem(step.id, item.id)}
                                  >
                                    <Trash2 className="w-4 h-4 text-red-500" />
                                  </Button>
                                </div>
                              )
                            })}
                            <Button variant="outline" size="sm" onClick={() => addInfoItem(step.id)} className="w-full">
                              <Plus className="w-4 h-4 mr-1" />
                              Adicionar Item
                            </Button>
                          </div>
                        )}
                      </div>

                      {/* Pergunta */}
                      <div>
                        <Label>Pergunta</Label>
                        <Input
                          value={step.question}
                          onChange={(e) => updateStep(step.id, { question: e.target.value })}
                          placeholder="Ex: Qual sua primeira ação?"
                          className="mt-1 bg-mn-surface border-mn-border-light"
                        />
                      </div>

                      {/* Opções de Resposta */}
                      <div>
                        <div className="flex items-center justify-between">
                          <div>
                            <Label>Opções de Resposta</Label>
                            <p className="text-xs text-mn-muted">Clique no círculo para marcar a resposta correta</p>
                          </div>
                          <Button variant="outline" size="sm" onClick={() => addOption(step.id)}>
                            <Plus className="w-4 h-4 mr-1" />
                            Adicionar Opção
                          </Button>
                        </div>
                        <div className="mt-2 space-y-2">
                          {step.options.map((option, optIndex) => (
                            <div key={optIndex} className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => updateStep(step.id, { correctOption: optIndex })}
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                                  step.correctOption === optIndex
                                    ? "border-green-600 bg-green-600 text-white"
                                    : "border-mn-border-light hover:border-green-400"
                                }`}
                              >
                                {step.correctOption === optIndex && (
                                  <CheckCircle className="w-4 h-4" />
                                )}
                              </button>
                              <Input
                                value={option}
                                onChange={(e) => updateOption(step.id, optIndex, e.target.value)}
                                placeholder={`Opção ${optIndex + 1}`}
                                className={`bg-mn-surface border-mn-border-light ${
                                  step.correctOption === optIndex ? "border-green-300 bg-green-50" : ""
                                }`}
                              />
                              {step.options.length > 2 && (
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="shrink-0"
                                  onClick={() => removeOption(step.id, optIndex)}
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                              )}
                            </div>
                          ))}
                        </div>
                        {step.correctOption === null && step.options.some(o => o) && (
                          <p className="text-xs text-yellow-600 mt-2 flex items-center gap-1">
                            <Activity className="w-3 h-3" />
                            Selecione a resposta correta clicando no círculo
                          </p>
                        )}
                      </div>

                      {/* Feedback */}
                      <div>
                        <Label>Feedback (após resposta)</Label>
                        <Textarea
                          value={step.feedback}
                          onChange={(e) => updateStep(step.id, { feedback: e.target.value })}
                          placeholder="Ex: Correto! Em assistolia, a prioridade é iniciar RCP de alta qualidade imediatamente."
                          className="mt-1 bg-mn-surface border-mn-border-light"
                          rows={2}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Delete Step Confirmation Dialog */}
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

      {/* Preview Dialog - Simulação Completa */}
      <Dialog open={previewOpen} onOpenChange={closePreview}>
        <DialogContent className="bg-mn-green-900 border-none max-w-md p-0 gap-0 max-h-[90vh] overflow-hidden">
          {/* Header com Timer */}
          <div className="flex items-center justify-between p-4 border-b border-mn-surface/10">
            <div className="flex items-center gap-3">
              <div className="text-mn-surface font-semibold">{form.title || "Modo Plantão"}</div>
            </div>
            <div className={`flex items-center gap-2 font-mono text-lg font-bold ${
              previewTimer <= 30 ? "text-red-400" : previewTimer <= 60 ? "text-yellow-400" : "text-mn-surface"
            }`}>
              <Clock className="w-5 h-5" />
              {formatTime(previewTimer)}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-1 bg-mn-surface/20">
            <div 
              className="h-full bg-mn-surface transition-all duration-300"
              style={{ width: `${((currentPreviewStep + 1) / steps.length) * 100}%` }}
            />
          </div>

          {/* Content Area */}
          <div className="bg-mn-surface overflow-y-auto" style={{ maxHeight: 'calc(90vh - 120px)' }}>
            {/* Tela Finalizada */}
            {previewFinished ? (
              <div className="p-6 text-center">
                <div className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center ${
                  previewTimer === 0 ? "bg-red-100" : "bg-green-100"
                }`}>
                  {previewTimer === 0 ? (
                    <Clock className="w-10 h-10 text-red-600" />
                  ) : (
                    <CheckCircle className="w-10 h-10 text-green-600" />
                  )}
                </div>
                
                <h3 className="text-xl font-bold text-mn-text mb-2">
                  {previewTimer === 0 ? "Tempo Esgotado!" : "Caso Finalizado!"}
                </h3>
                
                <p className="text-mn-muted mb-6">
                  {previewTimer === 0 
                    ? "O tempo de 3 minutos acabou antes de completar todas as telas."
                    : `Você completou o caso em ${formatTime(TIME_LIMIT - previewTimer)}`
                  }
                </p>

                {/* Resultado */}
                <div className="bg-mn-surface-alt rounded-xl p-4 mb-6">
                  <div className="text-3xl font-bold text-mn-green-900 mb-1">
                    {getCorrectAnswersCount()}/{steps.filter(s => s.question).length}
                  </div>
                  <div className="text-sm text-mn-muted">Respostas corretas</div>
                </div>

                {/* Resumo por Tela */}
                <div className="text-left space-y-2 mb-6">
                  <h4 className="font-semibold text-mn-text text-sm">Resumo das Telas:</h4>
                  {steps.map((step, index) => {
                    const answer = previewAnswers[index]
                    const isCorrect = answer === step.correctOption
                    const hasQuestion = !!step.question
                    return (
                      <div key={step.id} className="flex items-center gap-2 text-sm">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          !hasQuestion 
                            ? "bg-gray-100 text-gray-500"
                            : isCorrect 
                              ? "bg-green-100 text-green-700" 
                              : answer !== null 
                                ? "bg-red-100 text-red-700"
                                : "bg-gray-100 text-gray-500"
                        }`}>
                          {index + 1}
                        </span>
                        <span className="flex-1 text-mn-text truncate">
                          {step.header || step.situation?.substring(0, 30) || `Tela ${index + 1}`}
                          {step.situation && step.situation.length > 30 && "..."}
                        </span>
                        {hasQuestion && (
                          <span className={isCorrect ? "text-green-600" : answer !== null ? "text-red-600" : "text-gray-400"}>
                            {isCorrect ? "✓" : answer !== null ? "✗" : "—"}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>

                <Button
                  onClick={closePreview}
                  className="w-full bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                >
                  Fechar Simulação
                </Button>
              </div>
            ) : steps.length > 0 && steps[currentPreviewStep] ? (
              <>
                {/* Indicador de Tela */}
                <div className="px-4 pt-4 flex items-center justify-between">
                  <span className="text-xs text-mn-muted">
                    Tela {currentPreviewStep + 1} de {steps.length}
                  </span>
                  <div className="flex gap-1">
                    {steps.map((_, i) => (
                      <div 
                        key={i}
                        className={`w-2 h-2 rounded-full ${
                          i < currentPreviewStep 
                            ? "bg-mn-green-900" 
                            : i === currentPreviewStep 
                              ? "bg-mn-green-900" 
                              : "bg-mn-border-light"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Header da Tela */}
                {steps[currentPreviewStep].header && (
                  <div className="mx-4 mt-3 bg-mn-green-900 px-4 py-2 rounded-lg">
                    <p className="text-mn-surface font-medium">{steps[currentPreviewStep].header}</p>
                  </div>
                )}

                <div className="p-4 space-y-4">
                  {/* Situação */}
                  {steps[currentPreviewStep].situation && (
                    <div className="bg-mn-surface-alt rounded-lg p-4">
                      <h4 className="font-semibold text-mn-text mb-2">Situação</h4>
                      <p className="text-mn-muted text-sm leading-relaxed">{steps[currentPreviewStep].situation}</p>
                    </div>
                  )}

                  {/* Sinais Vitais */}
                  {hasAnyVitalToShow(steps[currentPreviewStep]) && (
                    <div className="bg-mn-surface-alt rounded-lg p-4">
                      <h4 className="font-semibold text-mn-text mb-3">Sinais Vitais</h4>
                      <div className="grid grid-cols-2 gap-3">
                        {steps[currentPreviewStep].vitals.fc.show && steps[currentPreviewStep].vitals.fc.value && (
                          <div className="bg-mn-surface p-3 rounded-lg border border-mn-border-light">
                            <p className="text-xs text-mn-muted uppercase tracking-wide">FC</p>
                            <p className="font-bold text-mn-text">{steps[currentPreviewStep].vitals.fc.value}</p>
                          </div>
                        )}
                        {steps[currentPreviewStep].vitals.fr.show && steps[currentPreviewStep].vitals.fr.value && (
                          <div className="bg-mn-surface p-3 rounded-lg border border-mn-border-light">
                            <p className="text-xs text-mn-muted uppercase tracking-wide">FR</p>
                            <p className="font-bold text-mn-text">{steps[currentPreviewStep].vitals.fr.value}</p>
                          </div>
                        )}
                        {steps[currentPreviewStep].vitals.pa.show && steps[currentPreviewStep].vitals.pa.value && (
                          <div className="bg-mn-surface p-3 rounded-lg border border-mn-border-light">
                            <p className="text-xs text-mn-muted uppercase tracking-wide">PA</p>
                            <p className="font-bold text-mn-text">{steps[currentPreviewStep].vitals.pa.value}</p>
                          </div>
                        )}
                        {steps[currentPreviewStep].vitals.temp.show && steps[currentPreviewStep].vitals.temp.value && (
                          <div className="bg-mn-surface p-3 rounded-lg border border-mn-border-light">
                            <p className="text-xs text-mn-muted uppercase tracking-wide">Temp</p>
                            <p className="font-bold text-mn-text">{steps[currentPreviewStep].vitals.temp.value}</p>
                          </div>
                        )}
                        {steps[currentPreviewStep].vitals.spo2.show && steps[currentPreviewStep].vitals.spo2.value && (
                          <div className="bg-mn-surface p-3 rounded-lg border border-mn-border-light">
                            <p className="text-xs text-mn-muted uppercase tracking-wide">SpO2</p>
                            <p className="font-bold text-mn-text">{steps[currentPreviewStep].vitals.spo2.value}</p>
                          </div>
                        )}
                        {steps[currentPreviewStep].vitals.ritmo.show && steps[currentPreviewStep].vitals.ritmo.value && (
                          <div className="bg-mn-surface p-3 rounded-lg border border-mn-border-light">
                            <p className="text-xs text-mn-muted uppercase tracking-wide">Ritmo</p>
                            <p className="font-bold text-mn-text">{steps[currentPreviewStep].vitals.ritmo.value}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Parâmetros */}
                  {steps[currentPreviewStep].showParameters && steps[currentPreviewStep].parameters.length > 0 && (
                    <div className="bg-mn-surface-alt rounded-lg p-4">
                      <h4 className="font-semibold text-mn-text mb-3">Parâmetros</h4>
                      <div className="space-y-2">
                        {steps[currentPreviewStep].parameters.map((param, i) => (
                          <div key={i} className="flex items-center gap-3 text-sm">
                            <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
                            <span className="text-mn-text">{param}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Texto Corrido */}
                  {steps[currentPreviewStep].showInfoText && steps[currentPreviewStep].infoText && (
                    <div className="bg-mn-surface-alt rounded-lg p-4">
                      <p className="text-mn-text text-sm whitespace-pre-wrap">{steps[currentPreviewStep].infoText}</p>
                    </div>
                  )}

                  {/* Itens com Ícones */}
                  {steps[currentPreviewStep].showInfoItems && steps[currentPreviewStep].infoItems.length > 0 && (
                    <div className="bg-mn-surface-alt rounded-lg p-4">
                      <div className="space-y-2">
                        {steps[currentPreviewStep].infoItems.map((item) => {
                          const IconComponent = availableIcons.find(ic => ic.value === item.icon)?.icon || CircleCheck
                          return (
                            <div key={item.id} className="flex items-center gap-3 p-2 bg-mn-surface rounded-lg">
                              <div className="w-8 h-8 rounded-full bg-mn-green-900 flex items-center justify-center shrink-0">
                                <IconComponent className="w-4 h-4 text-mn-surface" />
                              </div>
                              <span className="text-mn-text text-sm">{item.text}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Pergunta e Opções */}
                  {steps[currentPreviewStep].question && (
                    <div className="bg-mn-surface-alt rounded-lg p-4">
                      <h4 className="font-semibold text-mn-text mb-4">{steps[currentPreviewStep].question}</h4>
                      <div className="space-y-2">
                        {steps[currentPreviewStep].options.filter(o => o).map((option, i) => {
                          const isSelected = selectedOption === i
                          const isCorrect = i === steps[currentPreviewStep].correctOption
                          const showResult = showFeedback
                          
                          return (
                            <button
                              key={i}
                              type="button"
                              disabled={showFeedback}
                              className={`w-full p-4 text-left rounded-xl border-2 text-sm transition-all ${
                                showResult
                                  ? isCorrect
                                    ? "bg-green-50 border-green-500 text-green-800"
                                    : isSelected
                                      ? "bg-red-50 border-red-500 text-red-800"
                                      : "bg-mn-surface border-mn-border-light text-mn-muted"
                                  : isSelected
                                    ? "bg-mn-green-900 text-mn-surface border-mn-green-900"
                                    : "bg-mn-surface border-mn-border-light hover:border-mn-green-800 text-mn-text"
                              }`}
                              onClick={() => handleSelectOption(i)}
                            >
                              <div className="flex items-center gap-3">
                                <span className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold shrink-0 ${
                                  showResult
                                    ? isCorrect
                                      ? "border-green-500 bg-green-500 text-white"
                                      : isSelected
                                        ? "border-red-500 bg-red-500 text-white"
                                        : "border-mn-border-light text-mn-muted"
                                    : isSelected
                                      ? "border-mn-surface bg-mn-surface text-mn-green-900"
                                      : "border-mn-border-light text-mn-muted"
                                }`}>
                                  {showResult && isCorrect ? "✓" : showResult && isSelected && !isCorrect ? "✗" : String.fromCharCode(65 + i)}
                                </span>
                                <span>{option}</span>
                              </div>
                            </button>
                          )
                        })}
                      </div>

                      {/* Feedback */}
                      {showFeedback && (
                        <div className={`mt-4 p-4 rounded-xl ${
                          selectedOption === steps[currentPreviewStep].correctOption
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}>
                          <p className="font-semibold mb-1">
                            {selectedOption === steps[currentPreviewStep].correctOption ? "Correto!" : "Incorreto"}
                          </p>
                          <p className="text-sm">
                            {steps[currentPreviewStep].feedback || 
                              (selectedOption === steps[currentPreviewStep].correctOption 
                                ? "Muito bem! Você escolheu a opção correta."
                                : "A resposta correta está destacada em verde."
                              )
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="p-4 border-t border-mn-border-light bg-mn-surface">
                  {showFeedback || !steps[currentPreviewStep].question ? (
                    <Button
                      onClick={nextPreviewStep}
                      className="w-full bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                    >
                      {currentPreviewStep < steps.length - 1 ? (
                        <>
                          Próxima Tela
                          <ChevronRight className="w-4 h-4 ml-2" />
                        </>
                      ) : (
                        "Finalizar Caso"
                      )}
                    </Button>
                  ) : (
                    <p className="text-center text-sm text-mn-muted">
                      Selecione uma opção para continuar
                    </p>
                  )}
                </div>
              </>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
