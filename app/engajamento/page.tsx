"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { EngagementChart } from "@/components/institutional/charts/engagement-chart"
import { GroupComparisonChart } from "@/components/institutional/charts/group-comparison-chart"
import { StudyPatternsChart } from "@/components/institutional/charts/study-patterns-chart"
import { TimeFilters, type TimePeriod } from "@/components/institutional/time-filters"
import {
  mockEngagementOverTime,
  mockGroupComparison,
  mockStudyPatternsByHour,
} from "@/lib/mocks/institutional"

export default function EngagementPage() {
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>("monthly")
  const [compareWithPrevious, setCompareWithPrevious] = useState(false)

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h1 className="text-3xl font-bold text-mn-text">Engajamento Acadêmico</h1>
        <p className="text-mn-muted mt-2">
          Análise detalhada do engajamento dos alunos vinculados ao longo do tempo
        </p>
      </div>

      <TimeFilters
        selectedPeriod={selectedPeriod}
        onPeriodChange={setSelectedPeriod}
        compareWithPrevious={compareWithPrevious}
        onCompareChange={setCompareWithPrevious}
      />

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-mn-surface border-mn-border">
          <CardHeader>
            <CardTitle className="text-lg">Evolução do Engajamento</CardTitle>
            <p className="text-sm text-mn-muted mt-1">
              Taxa de engajamento e número de alunos ativos ao longo do tempo
            </p>
          </CardHeader>
          <CardContent>
            <EngagementChart data={mockEngagementOverTime} showActiveStudents />
          </CardContent>
        </Card>

        <Card className="bg-mn-surface border-mn-border">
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

      <Card className="bg-mn-surface border-mn-border">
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
    </div>
  )
}
