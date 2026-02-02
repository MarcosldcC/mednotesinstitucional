"use client"

import { Users, Brain, Bell, MessageSquare, TrendingUp, TrendingDown } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { mockDashboardMetrics, mockAuditLogs, mockUsersByPlan, mockWeeklyActivity } from "@/lib/mocks"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts"

const metrics = [
  {
    title: "Usuários Ativos",
    value: mockDashboardMetrics.activeUsers.toLocaleString("pt-BR"),
    change: mockDashboardMetrics.activeUsersChange,
    icon: Users,
  },
  {
    title: "Simulações Concluídas",
    value: mockDashboardMetrics.simulationsCompleted.toLocaleString("pt-BR"),
    change: mockDashboardMetrics.simulationsChange,
    icon: Brain,
  },
  {
    title: "Notificações Enviadas",
    value: mockDashboardMetrics.notificationsSent.toString(),
    change: mockDashboardMetrics.notificationsChange,
    icon: Bell,
  },
  {
    title: "Conversas Abertas",
    value: mockDashboardMetrics.openConversations.toString(),
    change: mockDashboardMetrics.conversationsChange,
    icon: MessageSquare,
  },
]

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h1 className="text-2xl font-bold text-mn-text">Dashboard</h1>
        <p className="text-mn-muted">Visão geral do MedNotes</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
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
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <CardHeader>
            <CardTitle className="text-lg">Usuários por Plano</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                count: { label: "Usuários" },
                plan: { label: "Plano" },
              }}
              className="h-64 w-full"
            >
              <BarChart data={mockUsersByPlan} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-mn-border-light" />
                <XAxis dataKey="plan" tick={{ fill: "var(--mn-muted)", fontSize: 12 }} />
                <YAxis tick={{ fill: "var(--mn-muted)", fontSize: 12 }} allowDecimals={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="count" fill="var(--mn-green-900)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <CardHeader>
            <CardTitle className="text-lg">Atividade Semanal</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                simulações: { label: "Simulações", color: "var(--mn-green-900)" },
                notificações: { label: "Notificações", color: "var(--mn-muted)" },
              }}
              className="h-64 w-full"
            >
              <LineChart data={mockWeeklyActivity} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-mn-border-light" />
                <XAxis dataKey="day" tick={{ fill: "var(--mn-muted)", fontSize: 12 }} />
                <YAxis tick={{ fill: "var(--mn-muted)", fontSize: 12 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="simulações"
                  stroke="var(--mn-green-900)"
                  strokeWidth={2}
                  dot={{ fill: "var(--mn-green-900)" }}
                />
                <Line
                  type="monotone"
                  dataKey="notificações"
                  stroke="var(--mn-muted)"
                  strokeWidth={2}
                  dot={{ fill: "var(--mn-muted)" }}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Audit Log */}
      <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Últimas Alterações</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockAuditLogs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="flex items-start justify-between py-3 border-b border-mn-border-light last:border-0 transition-colors duration-150 hover:bg-mn-surface-alt/50 rounded-lg px-2 -mx-2"
              >
                <div>
                  <p className="font-medium text-mn-text">{log.action}</p>
                  <p className="text-sm text-mn-muted">{log.details}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-mn-muted">{log.admin}</p>
                  <p className="text-xs text-mn-muted">{log.timestamp}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
