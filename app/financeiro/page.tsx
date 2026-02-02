"use client"

import { useState, useEffect } from "react"
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Wallet,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Calendar,
  Receipt,
  ArrowDownLeft,
  Repeat,
  Search,
  Filter,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { mockFinancialEvolution } from "@/lib/mocks"
import { exportToCSV } from "@/lib/export-utils"
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts"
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
import { Switch } from "@/components/ui/switch"

const financialMetrics = [
  {
    title: "Lucro do App",
    value: "R$ 124.500",
    change: 12.4,
    subtitle: "Este mês",
    icon: DollarSign,
  },
  {
    title: "Receita Total",
    value: "R$ 189.200",
    change: 8.2,
    subtitle: "Receita bruta",
    icon: TrendingUp,
  },
  {
    title: "Despesas",
    value: "R$ 64.700",
    change: -3.1,
    subtitle: "Custos operacionais",
    icon: ArrowDownRight,
  },
  {
    title: "MRR",
    value: "R$ 156.800",
    change: 5.6,
    subtitle: "Receita recorrente mensal",
    icon: CreditCard,
  },
]

const revenueBySource = [
  { source: "Assinaturas Pro", value: "R$ 98.400", percent: 52 },
  { source: "Assinaturas Básico", value: "R$ 42.200", percent: 22 },
  { source: "Marketplace", value: "R$ 31.600", percent: 17 },
  { source: "Outros", value: "R$ 17.000", percent: 9 },
]

type FrequenciaRecorrente = "mensal" | "anual"

type Transacao = {
  id: string
  descricao: string
  valor: number
  tipo: "entrada" | "saida"
  data: string
  recorrente?: boolean
  frequencia?: FrequenciaRecorrente
}

const FINANCEIRO_STORAGE_KEY = "mednotes-financeiro-transacoes"

const transacoesIniciais: Transacao[] = [
  { id: "1", descricao: "Assinatura Pro - Dr. Paulo Silva", valor: 49.9, tipo: "entrada", data: "2025-01-30", recorrente: true, frequencia: "mensal" },
  { id: "2", descricao: "Assinatura Básico - Ana Costa", valor: 0, tipo: "entrada", data: "2025-01-30" },
  { id: "3", descricao: "Marketplace - Curso ECG", valor: 297, tipo: "entrada", data: "2025-01-29" },
  { id: "4", descricao: "Infraestrutura (servidores)", valor: 12500, tipo: "saida", data: "2025-01-28", recorrente: true, frequencia: "mensal" },
  { id: "5", descricao: "Assinatura Pro - Dra. Maria Santos", valor: 49.9, tipo: "entrada", data: "2025-01-28", recorrente: true, frequencia: "mensal" },
  { id: "6", descricao: "Marketing digital", valor: 8500, tipo: "saida", data: "2025-01-27" },
  { id: "7", descricao: "Assinatura Institucional - Hospital XYZ", valor: 4500, tipo: "entrada", data: "2025-01-26", recorrente: true, frequencia: "mensal" },
  { id: "8", descricao: "Suporte e ferramentas", valor: 1200, tipo: "saida", data: "2025-01-25", recorrente: true, frequencia: "mensal" },
]

function normalizeTransacao(t: Transacao): Transacao {
  return {
    ...t,
    recorrente: t.recorrente ?? false,
    frequencia: t.recorrente ? (t.frequencia ?? "mensal") : undefined,
  }
}

function loadTransacoes(): Transacao[] {
  if (typeof window === "undefined") return transacoesIniciais
  try {
    const raw = localStorage.getItem(FINANCEIRO_STORAGE_KEY)
    if (!raw) return transacoesIniciais
    const parsed = JSON.parse(raw) as Transacao[]
    return parsed.map(normalizeTransacao)
  } catch {
    return transacoesIniciais
  }
}

function saveTransacoes(transacoes: Transacao[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(FINANCEIRO_STORAGE_KEY, JSON.stringify(transacoes))
}

function getInicioFimPeriodo(periodo: string): { inicio: Date; fim: Date } | null {
  const now = new Date()
  const ano = now.getFullYear()
  const mes = now.getMonth()
  if (periodo === "este-mes") {
    return { inicio: new Date(ano, mes, 1), fim: new Date() }
  }
  if (periodo === "mes-passado") {
    return { inicio: new Date(ano, mes - 1, 1), fim: new Date(ano, mes, 0) }
  }
  if (periodo === "ultimos-3-meses") {
    const inicio = new Date(ano, mes - 2, 1)
    return { inicio, fim: new Date() }
  }
  if (periodo === "este-ano") {
    return { inicio: new Date(ano, 0, 1), fim: new Date() }
  }
  return null
}

export default function AdminFinanceiroPage() {
  const [periodo, setPeriodo] = useState("este-mes")
  const [transacoes, setTransacoes] = useState<Transacao[]>(transacoesIniciais)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [filtroTipo, setFiltroTipo] = useState<"todos" | "entrada" | "saida">("todos")
  const [filtroRecorrente, setFiltroRecorrente] = useState<"todos" | "sim" | "nao">("todos")
  const [filtroPeriodoTransacoes, setFiltroPeriodoTransacoes] = useState("todos")
  const [filtroBusca, setFiltroBusca] = useState("")
  const [novaTransacao, setNovaTransacao] = useState({
    descricao: "",
    valor: "",
    tipo: "entrada" as "entrada" | "saida",
    data: new Date().toISOString().slice(0, 10),
    recorrente: false,
    frequencia: "mensal" as FrequenciaRecorrente,
  })

  useEffect(() => {
    setTransacoes(loadTransacoes())
  }, [])

  const handleAddTransacao = (e: React.FormEvent) => {
    e.preventDefault()
    const valor = parseFloat(novaTransacao.valor.replace(",", "."))
    if (!novaTransacao.descricao.trim() || isNaN(valor) || valor < 0) return
    const item: Transacao = {
      id: Date.now().toString(),
      descricao: novaTransacao.descricao.trim(),
      valor,
      tipo: novaTransacao.tipo,
      data: novaTransacao.data,
      recorrente: novaTransacao.recorrente,
      frequencia: novaTransacao.recorrente ? novaTransacao.frequencia : undefined,
    }
    const atualizadas = [item, ...transacoes]
    setTransacoes(atualizadas)
    saveTransacoes(atualizadas)
    setNovaTransacao({
      descricao: "",
      valor: "",
      tipo: "entrada",
      data: new Date().toISOString().slice(0, 10),
      recorrente: false,
      frequencia: "mensal",
    })
    setDialogOpen(false)
  }

  const handleExportar = () => {
    const data = transacoesFiltradas.map((t) => ({
      id: t.id,
      descricao: t.descricao,
      valor: t.valor,
      tipo: t.tipo === "entrada" ? "Entrada" : "Saída",
      data: t.data,
      recorrente: t.recorrente ? "Sim" : "Não",
      frequencia: t.frequencia ?? "-",
    }))
    exportToCSV(data, `financeiro-transacoes-${new Date().toISOString().slice(0, 10)}.csv`)
  }

  const transacoesFiltradas = transacoes.filter((t) => {
    if (filtroTipo !== "todos" && t.tipo !== filtroTipo) return false
    if (filtroRecorrente === "sim" && !t.recorrente) return false
    if (filtroRecorrente === "nao" && t.recorrente) return false
    if (filtroBusca.trim()) {
      const busca = filtroBusca.trim().toLowerCase()
      if (!t.descricao.toLowerCase().includes(busca)) return false
    }
    if (filtroPeriodoTransacoes !== "todos") {
      const range = getInicioFimPeriodo(filtroPeriodoTransacoes)
      if (range) {
        const dataTrans = new Date(t.data + "T12:00:00")
        if (dataTrans < range.inicio || dataTrans > range.fim) return false
      }
    }
    return true
  })

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-mn-text">Financeiro</h1>
          <p className="text-mn-muted">Lucro do app, receita e métricas financeiras</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={periodo} onValueChange={setPeriodo}>
            <SelectTrigger className="w-[180px]">
              <Calendar className="w-4 h-4 mr-2 text-mn-muted" />
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="este-mes">Este mês</SelectItem>
              <SelectItem value="mes-passado">Mês passado</SelectItem>
              <SelectItem value="ultimos-3">Últimos 3 meses</SelectItem>
              <SelectItem value="este-ano">Este ano</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            className="border-mn-border text-mn-text hover:bg-mn-surface-alt"
            onClick={handleExportar}
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Métricas principais */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {financialMetrics.map((metric, index) => (
          <Card key={index} className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-mn-muted">
                {metric.title}
              </CardTitle>
              <metric.icon className="w-5 h-5 text-mn-green-800" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-mn-text">{metric.value}</div>
              <div className="flex items-center gap-1 mt-1">
                {metric.change >= 0 ? (
                  <TrendingUp className="w-4 h-4 text-green-600" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-600" />
                )}
                <span
                  className={`text-sm ${metric.change >= 0 ? "text-green-600" : "text-red-600"}`}
                >
                  {metric.change >= 0 ? "+" : ""}
                  {metric.change}%
                </span>
                <span className="text-sm text-mn-muted">vs mês anterior</span>
              </div>
              <p className="text-xs text-mn-muted mt-1">{metric.subtitle}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Receita por fonte */}
        <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <CardHeader>
            <CardTitle className="text-lg">Receita por Fonte</CardTitle>
            <p className="text-sm text-mn-muted">Distribuição da receita no mês atual</p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {revenueBySource.map((item, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-mn-text">{item.source}</span>
                    <span className="text-mn-muted">{item.value}</span>
                  </div>
                  <div className="h-2 bg-mn-surface-alt rounded-full overflow-hidden">
                    <div
                      className="h-full bg-mn-green-900 rounded-full transition-all"
                      style={{ width: `${item.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Evolução Financeira */}
        <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <CardHeader>
            <CardTitle className="text-lg">Evolução Financeira</CardTitle>
            <p className="text-sm text-mn-muted">Últimos meses (R$ mil)</p>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                lucro: { label: "Lucro", color: "var(--mn-green-900)" },
                receita: { label: "Receita", color: "#16a34a" },
                despesas: { label: "Despesas", color: "#dc2626" },
              }}
              className="h-64 w-full"
            >
              <LineChart data={mockFinancialEvolution} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-mn-border-light" />
                <XAxis dataKey="month" tick={{ fill: "var(--mn-muted)", fontSize: 12 }} />
                <YAxis tick={{ fill: "var(--mn-muted)", fontSize: 12 }} tickFormatter={(v) => `R$ ${v}`} />
                <ChartTooltip content={<ChartTooltipContent formatter={(v) => `R$ ${Number(v).toFixed(1)} mil`} />} />
                <Line type="monotone" dataKey="lucro" stroke="var(--mn-green-900)" strokeWidth={2} dot={{ fill: "var(--mn-green-900)" }} name="lucro" />
                <Line type="monotone" dataKey="receita" stroke="#16a34a" strokeWidth={2} dot={{ fill: "#16a34a" }} name="receita" />
                <Line type="monotone" dataKey="despesas" stroke="#dc2626" strokeWidth={2} dot={{ fill: "#dc2626" }} name="despesas" />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Resumo rápido */}
      <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Resumo do Período</CardTitle>
          <p className="text-sm text-mn-muted">Comparativo com mês anterior</p>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="flex items-center gap-4 p-4 rounded-lg bg-mn-surface-alt">
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <ArrowUpRight className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-mn-muted">Margem de lucro</p>
                <p className="text-xl font-bold text-mn-text">65,8%</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-lg bg-mn-surface-alt">
              <div className="w-12 h-12 rounded-full bg-mn-green-900/10 flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-mn-green-900" />
              </div>
              <div>
                <p className="text-sm text-mn-muted">Assinaturas ativas</p>
                <p className="text-xl font-bold text-mn-text">2.847</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-4 rounded-lg bg-mn-surface-alt">
              <div className="w-12 h-12 rounded-full bg-mn-green-900/10 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-mn-green-900" />
              </div>
              <div>
                <p className="text-sm text-mn-muted">Ticket médio</p>
                <p className="text-xl font-bold text-mn-text">R$ 66,50</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Últimas transações */}
      <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="w-5 h-5" />
              Transações
            </CardTitle>
            <p className="text-sm text-mn-muted mt-1">
              Movimentações (entradas e saídas). Adicione receita ou despesa abaixo.
            </p>
          </div>
          <div className="flex gap-2">
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <Button
                size="sm"
                type="button"
                className="bg-green-600 hover:bg-green-700 text-white"
                onClick={() => {
                  setNovaTransacao((p) => ({ ...p, tipo: "entrada", descricao: "", valor: "", data: new Date().toISOString().slice(0, 10), recorrente: false, frequencia: "mensal" }))
                  setDialogOpen(true)
                }}
              >
                <ArrowUpRight className="w-4 h-4 mr-2" />
                Nova receita
              </Button>
              <Button
                size="sm"
                type="button"
                variant="outline"
                className="border-red-200 text-red-700 hover:bg-red-600 hover:text-white hover:border-red-600"
                onClick={() => {
                  setNovaTransacao((p) => ({ ...p, tipo: "saida", descricao: "", valor: "", data: new Date().toISOString().slice(0, 10), recorrente: false, frequencia: "mensal" }))
                  setDialogOpen(true)
                }}
              >
                <ArrowDownLeft className="w-4 h-4 mr-2" />
                Nova despesa
              </Button>
              <DialogContent className="sm:max-w-md" onPointerDownOutside={() => setDialogOpen(false)}>
                <DialogHeader>
                  <DialogTitle>
                    {novaTransacao.tipo === "entrada" ? "Nova receita" : "Nova despesa"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddTransacao} className="space-y-4">
                  <div>
                    <Label>Descrição</Label>
                    <Input
                      value={novaTransacao.descricao}
                      onChange={(e) => setNovaTransacao((p) => ({ ...p, descricao: e.target.value }))}
                      placeholder={novaTransacao.tipo === "entrada" ? "Ex: Assinatura Pro - Cliente X" : "Ex: Infraestrutura, Marketing"}
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label>Valor (R$)</Label>
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={novaTransacao.valor}
                      onChange={(e) => setNovaTransacao((p) => ({ ...p, valor: e.target.value }))}
                      placeholder="0,00"
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label>Data</Label>
                    <Input
                      type="date"
                      value={novaTransacao.data}
                      onChange={(e) => setNovaTransacao((p) => ({ ...p, data: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-mn-border p-4">
                    <div className="space-y-0.5">
                      <Label>Recorrente</Label>
                      <p className="text-xs text-mn-muted">Cobrança ou despesa que se repete</p>
                    </div>
                    <Switch
                      checked={novaTransacao.recorrente}
                      onCheckedChange={(checked) => setNovaTransacao((p) => ({ ...p, recorrente: checked }))}
                    />
                  </div>
                  {novaTransacao.recorrente && (
                    <div>
                      <Label>Frequência</Label>
                      <Select
                        value={novaTransacao.frequencia}
                        onValueChange={(v) => setNovaTransacao((p) => ({ ...p, frequencia: v as FrequenciaRecorrente }))}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mensal">Mensal</SelectItem>
                          <SelectItem value="anual">Anual</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div className="flex gap-2 justify-end pt-2">
                    <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button
                      type="submit"
                      className={novaTransacao.tipo === "entrada" ? "bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface" : "bg-red-600 hover:bg-red-700 text-white"}
                    >
                      {novaTransacao.tipo === "entrada" ? "Adicionar receita" : "Adicionar despesa"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filtros */}
          <div className="flex flex-col sm:flex-row gap-3 p-4 rounded-lg bg-mn-surface-alt border border-mn-border-light">
            <div className="flex items-center gap-2 text-sm font-medium text-mn-text shrink-0">
              <Filter className="w-4 h-4 text-mn-muted" />
              Filtros
            </div>
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mn-muted" />
              <Input
                placeholder="Buscar por descrição..."
                value={filtroBusca}
                onChange={(e) => setFiltroBusca(e.target.value)}
                className="pl-9 h-9 bg-mn-surface border-mn-border"
              />
            </div>
            <Select value={filtroTipo} onValueChange={(v) => setFiltroTipo(v as "todos" | "entrada" | "saida")}>
              <SelectTrigger className="w-full sm:w-[140px] h-9 bg-mn-surface border-mn-border">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os tipos</SelectItem>
                <SelectItem value="entrada">Entrada</SelectItem>
                <SelectItem value="saida">Saída</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filtroRecorrente} onValueChange={(v) => setFiltroRecorrente(v as "todos" | "sim" | "nao")}>
              <SelectTrigger className="w-full sm:w-[140px] h-9 bg-mn-surface border-mn-border">
                <SelectValue placeholder="Recorrente" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="sim">Recorrentes</SelectItem>
                <SelectItem value="nao">Únicas</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filtroPeriodoTransacoes} onValueChange={setFiltroPeriodoTransacoes}>
              <SelectTrigger className="w-full sm:w-[160px] h-9 bg-mn-surface border-mn-border">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os períodos</SelectItem>
                <SelectItem value="este-mes">Este mês</SelectItem>
                <SelectItem value="mes-passado">Mês passado</SelectItem>
                <SelectItem value="ultimos-3-meses">Últimos 3 meses</SelectItem>
                <SelectItem value="este-ano">Este ano</SelectItem>
              </SelectContent>
            </Select>
            {(filtroTipo !== "todos" || filtroRecorrente !== "todos" || filtroPeriodoTransacoes !== "todos" || filtroBusca) && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-mn-muted hover:text-mn-text shrink-0"
                onClick={() => {
                  setFiltroTipo("todos")
                  setFiltroRecorrente("todos")
                  setFiltroPeriodoTransacoes("todos")
                  setFiltroBusca("")
                }}
              >
                Limpar filtros
              </Button>
            )}
          </div>

          <div className="rounded-lg border border-mn-border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-mn-surface-alt border-b border-mn-border">
                  <th className="text-left font-medium text-mn-text px-4 py-3">Data</th>
                  <th className="text-left font-medium text-mn-text px-4 py-3">Descrição</th>
                  <th className="text-right font-medium text-mn-text px-4 py-3">Valor</th>
                  <th className="text-center font-medium text-mn-text px-4 py-3">Tipo</th>
                  <th className="text-center font-medium text-mn-text px-4 py-3">Recorrente</th>
                </tr>
              </thead>
              <tbody>
                {transacoesFiltradas.map((t) => (
                  <tr
                    key={t.id}
                    className="border-b border-mn-border-light last:border-0 hover:bg-mn-surface-alt/50"
                  >
                    <td className="px-4 py-3 text-mn-muted">
                      {new Date(t.data + "T12:00:00").toLocaleDateString("pt-BR")}
                    </td>
                    <td className="px-4 py-3 text-mn-text">{t.descricao}</td>
                    <td
                      className={`px-4 py-3 text-right font-medium ${
                        t.tipo === "entrada" ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {t.tipo === "entrada" ? "+" : "-"} R$ {t.valor.toLocaleString("pt-BR")}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                          t.tipo === "entrada"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {t.tipo === "entrada" ? "Entrada" : "Saída"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {t.recorrente ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-mn-green-900/10 text-mn-green-900">
                          <Repeat className="w-3 h-3" />
                          {t.frequencia === "anual" ? "Anual" : "Mensal"}
                        </span>
                      ) : (
                        <span className="text-mn-muted text-xs">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {transacoesFiltradas.length === 0 && (
            <div className="text-center py-8 text-mn-muted text-sm">
              Nenhuma transação encontrada com os filtros aplicados.
            </div>
          )}
          <p className="text-xs text-mn-muted">
            Exibindo {transacoesFiltradas.length} de {transacoes.length} transação(ões)
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
