"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Search,
  Download,
  Filter,
  User,
  Settings,
  FileText,
  CreditCard,
  Shield,
  AlertTriangle,
  CheckCircle,
  Info,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Coins,
  Activity,
  Terminal,
  FileSearch,
  ClipboardCheck,
  Eye,
  XCircle,
  BookOpen,
  Stethoscope,
  Bell,
  Globe,
  Zap,
  ShoppingBag,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import { exportToCSV } from "@/lib/export-utils"

// Mock data para logs de auditoria
const auditLogs = [
  {
    id: "1",
    action: "user.login",
    description: "Login realizado com sucesso",
    user: "admin@mednotes.com",
    ip: "192.168.1.100",
    timestamp: "2025-01-30T15:30:00",
    type: "info",
    resource: "auth",
  },
  {
    id: "2",
    action: "user.create",
    description: "Novo usuário criado: joao@email.com",
    user: "admin@mednotes.com",
    ip: "192.168.1.100",
    timestamp: "2025-01-30T14:45:00",
    type: "success",
    resource: "users",
  },
  {
    id: "3",
    action: "algorithm.update",
    description: "Algoritmo 'Protocolo de Sepse' atualizado",
    user: "editor@mednotes.com",
    ip: "192.168.1.101",
    timestamp: "2025-01-30T14:20:00",
    type: "info",
    resource: "content",
  },
  {
    id: "4",
    action: "plan.change",
    description: "Plano alterado de Básico para Premium - ID: USR-123",
    user: "admin@mednotes.com",
    ip: "192.168.1.100",
    timestamp: "2025-01-30T13:15:00",
    type: "success",
    resource: "billing",
  },
  {
    id: "5",
    action: "security.failed_login",
    description: "Tentativa de login falha para: teste@email.com",
    user: "Sistema",
    ip: "203.0.113.50",
    timestamp: "2025-01-30T12:00:00",
    type: "warning",
    resource: "security",
  },
  {
    id: "6",
    action: "settings.update",
    description: "Configurações de notificação atualizadas",
    user: "admin@mednotes.com",
    ip: "192.168.1.100",
    timestamp: "2025-01-30T11:30:00",
    type: "info",
    resource: "settings",
  },
  {
    id: "7",
    action: "user.delete",
    description: "Usuário removido: usuario_antigo@email.com",
    user: "admin@mednotes.com",
    ip: "192.168.1.100",
    timestamp: "2025-01-30T10:45:00",
    type: "warning",
    resource: "users",
  },
  {
    id: "8",
    action: "content.publish",
    description: "Conteúdo publicado: Guia de Emergência 2025",
    user: "editor@mednotes.com",
    ip: "192.168.1.101",
    timestamp: "2025-01-30T10:00:00",
    type: "success",
    resource: "content",
  },
  {
    id: "9",
    action: "security.permission_change",
    description: "Permissões alteradas para usuário: maria@mednotes.com",
    user: "admin@mednotes.com",
    ip: "192.168.1.100",
    timestamp: "2025-01-29T16:30:00",
    type: "warning",
    resource: "security",
  },
  {
    id: "10",
    action: "billing.refund",
    description: "Reembolso processado - Valor: R$ 29,90",
    user: "admin@mednotes.com",
    ip: "192.168.1.100",
    timestamp: "2025-01-29T15:00:00",
    type: "info",
    resource: "billing",
  },
]

const resourceConfig = {
  auth: { label: "Autenticação", icon: User, color: "bg-blue-100 text-blue-700" },
  users: { label: "Usuários", icon: User, color: "bg-green-100 text-green-700" },
  content: { label: "Conteúdo", icon: FileText, color: "bg-purple-100 text-purple-700" },
  billing: { label: "Faturamento", icon: CreditCard, color: "bg-yellow-100 text-yellow-700" },
  security: { label: "Segurança", icon: Shield, color: "bg-red-100 text-red-700" },
  settings: { label: "Configurações", icon: Settings, color: "bg-gray-100 text-gray-700" },
}

const typeConfig = {
  info: { icon: Info, color: "text-blue-600" },
  success: { icon: CheckCircle, color: "text-green-600" },
  warning: { icon: AlertTriangle, color: "text-yellow-600" },
  error: { icon: AlertTriangle, color: "text-red-600" },
}

// Mock: movimentação de tokens e requisições
const tokenMovements = [
  { id: "1", date: "2025-01-30", user: "joao@email.com", type: "consumo", tokens: 1250, endpoint: "completions" },
  { id: "2", date: "2025-01-30", user: "maria@email.com", type: "consumo", tokens: 890, endpoint: "embeddings" },
  { id: "3", date: "2025-01-30", user: "admin@mednotes.com", type: "consumo", tokens: 2100, endpoint: "completions" },
  { id: "4", date: "2025-01-29", user: "sistema", type: "crédito", tokens: 10000, endpoint: "-" },
  { id: "5", date: "2025-01-29", user: "editor@mednotes.com", type: "consumo", tokens: 450, endpoint: "embeddings" },
]
const requestStats = [
  { endpoint: "POST /api/completions", count: 1240, avgLatency: 320 },
  { endpoint: "GET /api/simulacoes", count: 890, avgLatency: 45 },
  { endpoint: "POST /api/auth/login", count: 156, avgLatency: 120 },
  { endpoint: "GET /api/planos", count: 2340, avgLatency: 28 },
  { endpoint: "POST /api/embeddings", count: 520, avgLatency: 180 },
]

// Mock: itens pendentes de curadoria
const pendingCuration = [
  {
    id: "1",
    type: "algorithm",
    title: "Insuficiência Cardíaca Aguda",
    category: "Cardiologia",
    author: "Dr. Carlos Silva",
    submittedAt: "2025-01-30T10:00:00",
    status: "review",
    moduleType: "algorithms", // Para filtro
  },
  {
    id: "2",
    type: "algorithm",
    title: "Sepse e Choque Séptico",
    category: "Emergência",
    author: "Dra. Ana Santos",
    submittedAt: "2025-01-29T15:30:00",
    status: "review",
    moduleType: "algorithms",
  },
  {
    id: "3",
    type: "algorithm",
    title: "Dor Torácica - Avaliação Inicial",
    category: "Cardiologia",
    author: "Dr. Pedro Lima",
    submittedAt: "2025-01-29T09:15:00",
    status: "review",
    moduleType: "algorithms",
  },
  {
    id: "4",
    type: "algorithm",
    title: "Febre em Pediatria",
    category: "Pediatria",
    author: "Dra. Maria Costa",
    submittedAt: "2025-01-28T14:00:00",
    status: "review",
    moduleType: "algorithms",
  },
  {
    id: "5",
    type: "modo_plantao",
    title: "Dor Torácica Aguda - Decisão Rápida",
    category: "Cardiologia",
    author: "Dr. João Oliveira",
    submittedAt: "2025-01-28T11:45:00",
    status: "review",
    moduleType: "modo_plantao",
  },
  {
    id: "6",
    type: "modo_plantao",
    title: "Anafilaxia - Conduta Imediata",
    category: "Emergência",
    author: "Dra. Ana Santos",
    submittedAt: "2025-01-27T16:00:00",
    status: "review",
    moduleType: "modo_plantao",
  },
  {
    id: "7",
    type: "product",
    title: "Estetoscópio Littmann Classic III",
    category: "Equipamentos",
    author: "Admin Marketplace",
    submittedAt: "2025-01-27T10:30:00",
    status: "review",
    moduleType: "marketplace",
  },
  {
    id: "8",
    type: "product",
    title: "Curso de ECG Avançado",
    category: "Cursos",
    author: "Admin Marketplace",
    submittedAt: "2025-01-26T14:00:00",
    status: "review",
    moduleType: "marketplace",
  },
  {
    id: "9",
    type: "notification",
    title: "Novos recursos disponíveis",
    category: "Anúncio",
    author: "Admin",
    submittedAt: "2025-01-30T09:00:00",
    status: "review",
    moduleType: "notificacoes",
  },
  {
    id: "10",
    type: "notification",
    title: "Manutenção programada",
    category: "Aviso",
    author: "Admin",
    submittedAt: "2025-01-29T16:30:00",
    status: "review",
    moduleType: "notificacoes",
  },
  {
    id: "11",
    type: "plan",
    title: "Atualização Plano Premium",
    category: "Planos",
    author: "Admin Financeiro",
    submittedAt: "2025-01-28T10:00:00",
    status: "review",
    moduleType: "planos",
  },
  {
    id: "12",
    type: "marketing",
    title: "Nova página de funcionalidades",
    category: "Site",
    author: "Marketing",
    submittedAt: "2025-01-27T14:30:00",
    status: "review",
    moduleType: "marketing",
  },
  {
    id: "13",
    type: "marketing",
    title: "Atualização de preços na landing",
    category: "Site",
    author: "Marketing",
    submittedAt: "2025-01-26T11:00:00",
    status: "review",
    moduleType: "marketing",
  },
]

const typeIcons = {
  algorithm: Stethoscope,
  modo_plantao: Zap,
  content: FileText,
  product: ShoppingBag,
  notification: Bell,
  marketing: Globe,
  plan: CreditCard,
}

const typeLabels = {
  algorithm: "Algoritmo",
  modo_plantao: "Modo Plantão",
  content: "Conteúdo",
  product: "Marketplace",
  notification: "Notificação",
  marketing: "Marketing",
  plan: "Plano",
}

// Categorias para filtro na curadoria
const curationCategories = [
  { value: "all", label: "Todos", icon: ClipboardCheck },
  { value: "algorithms", label: "Algoritmos", icon: Stethoscope },
  { value: "modo_plantao", label: "Modo Plantão", icon: Zap },
  { value: "marketplace", label: "Marketplace", icon: ShoppingBag },
  { value: "planos", label: "Planos", icon: CreditCard },
  { value: "notificacoes", label: "Notificações", icon: Bell },
  { value: "marketing", label: "Marketing", icon: Globe },
]

// Mock: logs gerais do app
const appLogs = [
  { id: "1", level: "info", message: "Servidor iniciado na porta 3000", timestamp: "2025-01-30T15:30:00", source: "server" },
  { id: "2", level: "warn", message: "Rate limit próximo do limite para IP 192.168.1.50", timestamp: "2025-01-30T15:28:00", source: "api" },
  { id: "3", level: "error", message: "Falha ao conectar ao banco de dados - retry em 5s", timestamp: "2025-01-30T15:25:00", source: "db" },
  { id: "4", level: "info", message: "Cache invalidado para /api/planos", timestamp: "2025-01-30T15:20:00", source: "cache" },
  { id: "5", level: "info", message: "Backup agendado executado com sucesso", timestamp: "2025-01-30T15:00:00", source: "cron" },
  { id: "6", level: "debug", message: "Request GET /api/usuarios - 200 OK", timestamp: "2025-01-30T14:55:00", source: "api" },
]

// Função para obter a URL de revisão baseada no tipo
const getReviewUrl = (item: { id: string; type: string }) => {
  switch (item.type) {
    case "algorithm":
      return `/algoritmos/${item.id}`
    case "modo_plantao":
      return `/modo-plantao/${item.id}`
    case "product":
      return `/marketplace?edit=${item.id}`
    case "notification":
      return `/notificacoes?edit=${item.id}`
    case "marketing":
      return `/marketing`
    case "plan":
      return `/planos?edit=${item.id}`
    default:
      return "#"
  }
}

function filterByDateRange<T extends { timestamp?: string }>(items: T[], range: string): T[] {
  if (range === "all") return items
  const now = new Date()
  const cutoff = new Date()
  if (range === "today") cutoff.setHours(0, 0, 0, 0)
  else if (range === "week") cutoff.setDate(cutoff.getDate() - 7)
  else if (range === "month") cutoff.setMonth(cutoff.getMonth() - 1)
  return items.filter((item) => {
    const t = item.timestamp ? new Date(item.timestamp) : null
    return t && t >= cutoff && t <= now
  })
}

export default function AuditoriaPage() {
  const [activeTab, setActiveTab] = useState("curadoria")
  const [searchQuery, setSearchQuery] = useState("")
  const [resourceFilter, setResourceFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [dateRange, setDateRange] = useState("today")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  
  // Filtro de categoria na curadoria
  const [curationFilter, setCurationFilter] = useState("all")
  const [curationConfirm, setCurationConfirm] = useState<{ item: typeof pendingCuration[0]; action: "approve" | "reject" } | null>(null)
  
  const filteredCuration = pendingCuration.filter((item) => {
    if (curationFilter === "all") return true
    return item.moduleType === curationFilter
  })

  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch =
      log.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.action.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesResource = resourceFilter === "all" || log.resource === resourceFilter
    const matchesType = typeFilter === "all" || log.type === typeFilter
    return matchesSearch && matchesResource && matchesType
  })

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage)
  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    return {
      date: date.toLocaleDateString("pt-BR"),
      time: date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
    }
  }

  const totalTokensConsumed = tokenMovements.filter((t) => t.type === "consumo").reduce((s, t) => s + t.tokens, 0)
  const totalRequests = requestStats.reduce((s, r) => s + r.count, 0)

  const handleConfirmCurationAction = () => {
    if (!curationConfirm) return
    if (curationConfirm.action === "approve") {
      alert(`"${curationConfirm.item.title}" aprovado e publicado no app!`)
    } else {
      alert(`"${curationConfirm.item.title}" rejeitado. O autor será notificado.`)
    }
    setCurationConfirm(null)
  }

  const handleExport = () => {
    const dateStr = new Date().toISOString().slice(0, 10)
    if (activeTab === "curadoria") {
      const data = filteredCuration.map((item) => ({
        id: item.id,
        tipo: item.type,
        titulo: item.title,
        categoria: item.category,
        autor: item.author,
        modulo: item.moduleType,
        enviadoEm: item.submittedAt,
      }))
      exportToCSV(data, `auditoria-curadoria-${dateStr}.csv`)
    } else if (activeTab === "auditoria") {
      const logsToExport = filterByDateRange(filteredLogs, dateRange)
      const data = logsToExport.map((log) => ({
        id: log.id,
        acao: log.action,
        descricao: log.description,
        usuario: log.user,
        ip: log.ip,
        tipo: log.type,
        recurso: log.resource,
        data: log.timestamp,
      }))
      exportToCSV(data, `auditoria-logs-${dateStr}.csv`)
    } else if (activeTab === "tokens") {
      const data1 = tokenMovements.map((t) => ({
        data: t.date,
        usuario: t.user,
        tipo: t.type,
        tokens: t.tokens,
        endpoint: t.endpoint,
      }))
      const data2 = requestStats.map((r) => ({
        endpoint: r.endpoint,
        requisicoes: r.count,
        latenciaMediaMs: r.avgLatency,
      }))
      exportToCSV(data1, `auditoria-tokens-${dateStr}.csv`)
      exportToCSV(data2, `auditoria-endpoints-${dateStr}.csv`)
    } else if (activeTab === "logs") {
      const data = appLogs.map((log) => ({
        id: log.id,
        nivel: log.level,
        mensagem: log.message,
        data: log.timestamp,
        origem: log.source,
      }))
      exportToCSV(data, `auditoria-app-logs-${dateStr}.csv`)
    }
  }

  return (
    <>
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-mn-text">Auditoria e Curadoria</h1>
          <p className="text-mn-muted">Curadoria de conteúdo, auditoria, tokens e logs</p>
        </div>
        <Button variant="outline" className="border-mn-border bg-transparent" onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" />
          Exportar
        </Button>
      </div>

      <TabsList className="bg-mn-surface border border-mn-border-light p-1 h-auto flex flex-wrap gap-1">
        <TabsTrigger value="curadoria" className="data-[state=active]:bg-mn-green-900 data-[state=active]:text-mn-surface">
          <ClipboardCheck className="w-4 h-4 mr-2" />
          Curadoria
        </TabsTrigger>
        <TabsTrigger value="auditoria" className="data-[state=active]:bg-mn-green-900 data-[state=active]:text-mn-surface">
          <FileSearch className="w-4 h-4 mr-2" />
          Auditoria
        </TabsTrigger>
        <TabsTrigger value="tokens" className="data-[state=active]:bg-mn-green-900 data-[state=active]:text-mn-surface">
          <Coins className="w-4 h-4 mr-2" />
          Tokens e Requisições
        </TabsTrigger>
        <TabsTrigger value="logs" className="data-[state=active]:bg-mn-green-900 data-[state=active]:text-mn-surface">
          <Terminal className="w-4 h-4 mr-2" />
          Logs do App
        </TabsTrigger>
      </TabsList>

      {/* Curadoria Tab */}
      <TabsContent value="curadoria" className="space-y-4 mt-1">
        {/* Info Alert */}
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="px-4 py-2.5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <p className="font-medium text-yellow-800">Atenção - Fluxo de Publicação</p>
                <p className="text-sm text-yellow-700 mt-1">
                  Todo conteúdo criado (algoritmos, casos clínicos, modo plantão, marketplace, planos, notificações e site de marketing) é salvo como <strong>Rascunho</strong> e precisa ser enviado para análise. 
                  Somente após a aprovação de um curador o conteúdo será publicado.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          {curationCategories.map((cat) => {
            const Icon = cat.icon
            const count = cat.value === "all" 
              ? pendingCuration.length 
              : pendingCuration.filter((c) => c.moduleType === cat.value).length
            return (
              <button
                key={cat.value}
                onClick={() => setCurationFilter(cat.value)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  curationFilter === cat.value
                    ? "bg-mn-green-900 text-mn-surface"
                    : "bg-mn-surface border border-mn-border-light text-mn-text hover:bg-mn-surface-alt"
                }`}
              >
                <Icon className="w-4 h-4" />
                {cat.label}
                <span className={`px-1.5 py-0.5 rounded-full text-xs ${
                  curationFilter === cat.value
                    ? "bg-mn-surface/20 text-mn-surface"
                    : "bg-mn-surface-alt text-mn-muted"
                }`}>
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Pending Items List */}
        <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md">
          <CardHeader className="px-4 sm:px-6">
            <CardTitle className="text-lg break-words">
              Itens Aguardando Aprovação ({filteredCuration.length})
              {curationFilter !== "all" && (
                <span className="text-sm font-normal text-mn-muted ml-2">
                  - Filtrando por: {curationCategories.find(c => c.value === curationFilter)?.label}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 sm:px-6 min-w-0">
            <div className="space-y-3 min-w-0">
              {filteredCuration.map((item) => {
                const TypeIcon = typeIcons[item.type as keyof typeof typeIcons]
                const typeLabel = typeLabels[item.type as keyof typeof typeLabels]
                const { date, time } = formatTimestamp(item.submittedAt)

                return (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-lg border border-mn-border-light hover:bg-mn-surface-alt transition-colors"
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className="p-2 rounded-lg bg-mn-green-900/10 shrink-0 flex items-center justify-center">
                        <TypeIcon className="w-5 h-5 text-mn-green-900" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-medium text-mn-text break-words">{item.title}</h3>
                          <span className="px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700 shrink-0">
                            {typeLabel}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm text-mn-muted">
                          <span>{item.category}</span>
                          <span className="w-1 h-1 rounded-full bg-mn-muted shrink-0 hidden sm:inline-block" />
                          <span>Enviado por: <strong className="text-mn-text">{item.author}</strong></span>
                          <span className="w-1 h-1 rounded-full bg-mn-muted shrink-0 hidden sm:inline-block" />
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3 shrink-0" />
                            {date} às {time}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Link href={getReviewUrl(item)}>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-2" />
                          Revisar
                        </Button>
                      </Link>
                      <Button 
                        size="sm" 
                        className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                        onClick={() => setCurationConfirm({ item, action: "approve" })}
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Aprovar
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => setCurationConfirm({ item, action: "reject" })}
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Rejeitar
                      </Button>
                    </div>
                  </div>
                )
              })}

              {filteredCuration.length === 0 && (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                  <p className="text-mn-text font-medium">Tudo em dia!</p>
                  <p className="text-mn-muted">
                    {curationFilter === "all" 
                      ? "Não há itens aguardando aprovação." 
                      : `Não há itens de "${curationCategories.find(c => c.value === curationFilter)?.label}" aguardando aprovação.`}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="auditoria" className="space-y-4 mt-2">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-mn-surface border-mn-border-light">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <Info className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">
                  {auditLogs.filter((l) => l.type === "info").length}
                </p>
                <p className="text-sm text-mn-muted">Informativos</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-mn-surface border-mn-border-light">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">
                  {auditLogs.filter((l) => l.type === "success").length}
                </p>
                <p className="text-sm text-mn-muted">Sucesso</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-mn-surface border-mn-border-light">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">
                  {auditLogs.filter((l) => l.type === "warning").length}
                </p>
                <p className="text-sm text-mn-muted">Alertas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-mn-surface border-mn-border-light">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-mn-green-900/10">
                <Shield className="w-5 h-5 text-mn-green-900" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">
                  {auditLogs.filter((l) => l.resource === "security").length}
                </p>
                <p className="text-sm text-mn-muted">Segurança</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-mn-surface border-mn-border-light">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mn-muted" />
              <Input
                placeholder="Buscar por ação, usuário ou descrição..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={resourceFilter} onValueChange={setResourceFilter}>
                <SelectTrigger className="w-40">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Recurso" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="auth">Autenticação</SelectItem>
                  <SelectItem value="users">Usuários</SelectItem>
                  <SelectItem value="content">Conteúdo</SelectItem>
                  <SelectItem value="billing">Faturamento</SelectItem>
                  <SelectItem value="security">Segurança</SelectItem>
                  <SelectItem value="settings">Configurações</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="info">Informativo</SelectItem>
                  <SelectItem value="success">Sucesso</SelectItem>
                  <SelectItem value="warning">Alerta</SelectItem>
                  <SelectItem value="error">Erro</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-36">
                  <Calendar className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Hoje</SelectItem>
                  <SelectItem value="week">Última semana</SelectItem>
                  <SelectItem value="month">Último mês</SelectItem>
                  <SelectItem value="all">Todo período</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Logs List */}
      <Card className="bg-mn-surface border-mn-border-light">
        <CardHeader>
          <CardTitle className="text-lg">Registros ({filteredLogs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {paginatedLogs.map((log) => {
              const resource = resourceConfig[log.resource as keyof typeof resourceConfig]
              const type = typeConfig[log.type as keyof typeof typeConfig]
              const ResourceIcon = resource.icon
              const TypeIcon = type.icon
              const { date, time } = formatTimestamp(log.timestamp)

              return (
                <div
                  key={log.id}
                  className="flex items-start gap-4 p-4 rounded-lg border border-mn-border-light hover:bg-mn-surface-alt transition-colors"
                >
                  <div className={`p-2 rounded-lg ${resource.color}`}>
                    <ResourceIcon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <TypeIcon className={`w-4 h-4 ${type.color}`} />
                      <span className="font-medium text-mn-text text-sm">{log.action}</span>
                    </div>
                    <p className="text-sm text-mn-text">{log.description}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-mn-muted">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {log.user}
                      </span>
                      <span>IP: {log.ip}</span>
                    </div>
                  </div>
                  <div className="text-right text-sm shrink-0">
                    <p className="text-mn-text flex items-center gap-1 justify-end">
                      <Calendar className="w-3 h-3" />
                      {date}
                    </p>
                    <p className="text-mn-muted flex items-center gap-1 justify-end">
                      <Clock className="w-3 h-3" />
                      {time}
                    </p>
                  </div>
                </div>
              )
            })}

            {paginatedLogs.length === 0 && (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-mn-muted mx-auto mb-2" />
                <p className="text-mn-muted">Nenhum registro encontrado</p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-mn-border-light">
              <p className="text-sm text-mn-muted">
                Mostrando {(currentPage - 1) * itemsPerPage + 1} a{" "}
                {Math.min(currentPage * itemsPerPage, filteredLogs.length)} de {filteredLogs.length}{" "}
                registros
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 bg-transparent"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="text-sm text-mn-text px-2">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 bg-transparent"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      </TabsContent>

      {/* Tokens e Requisições */}
      <TabsContent value="tokens" className="space-y-4 mt-2">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-mn-surface border-mn-border-light">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-mn-green-900/10">
                  <Coins className="w-5 h-5 text-mn-green-900" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-mn-text">{totalTokensConsumed.toLocaleString("pt-BR")}</p>
                  <p className="text-sm text-mn-muted">Tokens consumidos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-mn-surface border-mn-border-light">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100">
                  <Activity className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-mn-text">{totalRequests.toLocaleString("pt-BR")}</p>
                  <p className="text-sm text-mn-muted">Requisições (total)</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-mn-surface border-mn-border-light">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-100">
                  <Activity className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-mn-text">{requestStats.length}</p>
                  <p className="text-sm text-mn-muted">Endpoints ativos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-mn-surface border-mn-border-light">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-yellow-100">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-mn-text">
                    {Math.round(requestStats.reduce((s, r) => s + r.avgLatency, 0) / requestStats.length)} ms
                  </p>
                  <p className="text-sm text-mn-muted">Latência média</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-mn-surface border-mn-border-light">
          <CardHeader>
            <CardTitle className="text-lg">Movimentação de Tokens</CardTitle>
            <p className="text-sm text-mn-muted">Consumo e créditos por usuário e endpoint</p>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-mn-border-light overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-mn-surface-alt border-b border-mn-border-light">
                  <tr>
                    <th className="text-left p-3 font-medium text-mn-text">Data</th>
                    <th className="text-left p-3 font-medium text-mn-text">Usuário</th>
                    <th className="text-left p-3 font-medium text-mn-text">Tipo</th>
                    <th className="text-right p-3 font-medium text-mn-text">Tokens</th>
                    <th className="text-left p-3 font-medium text-mn-text">Endpoint</th>
                  </tr>
                </thead>
                <tbody>
                  {tokenMovements.map((t) => (
                    <tr key={t.id} className="border-b border-mn-border-light last:border-0 hover:bg-mn-surface-alt">
                      <td className="p-3 text-mn-text">{t.date}</td>
                      <td className="p-3 text-mn-text">{t.user}</td>
                      <td className="p-3">
                        <span className={t.type === "consumo" ? "text-amber-600" : "text-green-600"}>
                          {t.type === "consumo" ? "Consumo" : "Crédito"}
                        </span>
                      </td>
                      <td className="p-3 text-right font-medium text-mn-text">{t.tokens.toLocaleString("pt-BR")}</td>
                      <td className="p-3 text-mn-muted">{t.endpoint}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-mn-surface border-mn-border-light">
          <CardHeader>
            <CardTitle className="text-lg">Requisições por Endpoint</CardTitle>
            <p className="text-sm text-mn-muted">Volume e latência média</p>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-mn-border-light overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-mn-surface-alt border-b border-mn-border-light">
                  <tr>
                    <th className="text-left p-3 font-medium text-mn-text">Endpoint</th>
                    <th className="text-right p-3 font-medium text-mn-text">Requisições</th>
                    <th className="text-right p-3 font-medium text-mn-text">Latência média (ms)</th>
                  </tr>
                </thead>
                <tbody>
                  {requestStats.map((r, i) => (
                    <tr key={i} className="border-b border-mn-border-light last:border-0 hover:bg-mn-surface-alt">
                      <td className="p-3 text-mn-text font-mono text-xs">{r.endpoint}</td>
                      <td className="p-3 text-right text-mn-text">{r.count.toLocaleString("pt-BR")}</td>
                      <td className="p-3 text-right text-mn-muted">{r.avgLatency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Logs do App */}
      <TabsContent value="logs" className="space-y-4 mt-2">
        <Card className="bg-mn-surface border-mn-border-light">
          <CardHeader>
            <CardTitle className="text-lg">Logs do aplicativo</CardTitle>
            <p className="text-sm text-mn-muted">Eventos, erros e mensagens do servidor</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {appLogs.map((log) => {
                const levelColors: Record<string, string> = {
                  info: "bg-blue-100 text-blue-700",
                  warn: "bg-yellow-100 text-yellow-700",
                  error: "bg-red-100 text-red-700",
                  debug: "bg-gray-100 text-gray-700",
                }
                const { date, time } = formatTimestamp(log.timestamp)
                return (
                  <div
                    key={log.id}
                    className="flex items-start gap-4 p-4 rounded-lg border border-mn-border-light hover:bg-mn-surface-alt transition-colors"
                  >
                    <span className={`px-2 py-0.5 rounded text-xs font-medium shrink-0 ${levelColors[log.level] ?? "bg-gray-100 text-gray-700"}`}>
                      {log.level.toUpperCase()}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-mn-text">{log.message}</p>
                      <p className="text-xs text-mn-muted mt-1">
                        {date} {time} · {log.source}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>

    <AlertDialog open={!!curationConfirm} onOpenChange={(open) => !open && setCurationConfirm(null)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {curationConfirm?.action === "approve" ? "Aprovar item" : "Rejeitar item"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {curationConfirm?.action === "approve" ? (
              <>Tem certeza que deseja aprovar <strong>&quot;{curationConfirm?.item.title}&quot;</strong>? O conteúdo será publicado no app.</>
            ) : (
              <>Tem certeza que deseja rejeitar <strong>&quot;{curationConfirm?.item.title}&quot;</strong>? O autor será notificado.</>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirmCurationAction}
            className={curationConfirm?.action === "reject" ? "bg-red-600 hover:bg-red-700" : undefined}
          >
            {curationConfirm?.action === "approve" ? "Aprovar" : "Rejeitar"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    </>
  )
}
