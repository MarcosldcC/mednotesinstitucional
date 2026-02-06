"use client"

import { Users, TrendingUp, Clock, UsersRound } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MetricCard } from "@/components/institutional/metric-card"
import { EngagementChart } from "@/components/institutional/charts/engagement-chart"
import { GroupComparisonChart } from "@/components/institutional/charts/group-comparison-chart"
import { StudyPatternsChart } from "@/components/institutional/charts/study-patterns-chart"
import {
  mockInstitutionalMetrics,
  mockEngagementOverTime,
  mockGroupComparison,
  mockStudyPatternsByHour,
} from "@/lib/mocks/institutional"
import { useInstitutionalMetrics } from "@/hooks/use-institutional-metrics"

export default function InstitutionalDashboardPage() {
  const { metrics } = useInstitutionalMetrics()

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-mn-text">Dashboard Institucional</h1>
        <p className="text-mn-muted mt-2">
          Visão geral dos indicadores educacionais e engajamento acadêmico dos alunos vinculados
        </p>
      </div>

      {/* Metrics Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total de Alunos Vinculados"
          value={metrics.totalLinkedStudents}
          description="Alunos com vínculo ativo com a instituição"
          icon={Users}
        />
        <MetricCard
          title="Alunos Ativos"
          value={metrics.activeStudents}
          change={metrics.activeStudentsChange}
          description="Alunos que utilizaram o MedNotes nos últimos 30 dias"
          icon={UsersRound}
        />
        <MetricCard
          title="Taxa de Engajamento"
          value={`${metrics.engagementRate.toFixed(1)}%`}
          change={metrics.engagementRateChange}
          description="Percentual de alunos ativos em relação ao total vinculado"
          icon={TrendingUp}
        />
        <MetricCard
          title="Tempo Médio de Estudo"
          value={`${metrics.averageStudyTime.toFixed(1)}h`}
          change={metrics.averageStudyTimeChange}
          description="Média de horas de estudo por semana por aluno"
          icon={Clock}
        />
      </div>

      {/* Charts Section */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Engagement Over Time */}
        <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Evolução do Engajamento</CardTitle>
            <p className="text-sm text-mn-muted mt-1">
              Acompanhe a evolução da taxa de engajamento ao longo do tempo
            </p>
          </CardHeader>
          <CardContent>
            <EngagementChart data={mockEngagementOverTime} showActiveStudents />
          </CardContent>
        </Card>

        {/* Group Comparison */}
        <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Comparação entre Turmas</CardTitle>
            <p className="text-sm text-mn-muted mt-1">
              Taxa de engajamento por turma
            </p>
          </CardHeader>
          <CardContent>
            <GroupComparisonChart data={mockGroupComparison} metric="engajamento" />
          </CardContent>
        </Card>
      </div>

      {/* Study Patterns */}
      <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
        <CardHeader>
          <CardTitle className="text-lg">Padrões de Estudo</CardTitle>
          <p className="text-sm text-mn-muted mt-1">
            Distribuição do tempo de estudo ao longo do dia (dados agregados)
          </p>
        </CardHeader>
        <CardContent>
          <StudyPatternsChart data={mockStudyPatternsByHour} />
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-mn-surface border-mn-border">
          <CardHeader>
            <CardTitle className="text-lg">Organização Acadêmica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-mn-muted">Turmas criadas</span>
              <span className="text-lg font-semibold text-mn-text">{metrics.totalGroups}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-mn-muted">Turmas cadastradas</span>
              <span className="text-lg font-semibold text-mn-text">{metrics.totalClasses}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-mn-surface border-mn-border">
          <CardHeader>
            <CardTitle className="text-lg">Insights Educacionais</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-mn-muted">
              Os dados apresentados refletem o uso agregado do MedNotes pelos alunos vinculados.
              Nenhum dado pessoal individual é exibido, garantindo a privacidade dos estudantes.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
