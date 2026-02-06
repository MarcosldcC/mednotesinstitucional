"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ContentAnalysisChart } from "@/components/institutional/charts/content-analysis-chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { mockContentAnalysis } from "@/lib/mocks/institutional"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

export default function ContentAnalysisPage() {
  const [metric, setMetric] = useState<"studyCount" | "engagementRate">("studyCount")

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-mn-text">Análise de Conteúdo</h1>
          <p className="text-mn-muted mt-2">
            Padrões de estudo agregados por disciplina e área médica
          </p>
        </div>
        <Select value={metric} onValueChange={(v) => setMetric(v as typeof metric)}>
          <SelectTrigger className="w-[200px] bg-mn-surface-alt border-mn-border-light">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="studyCount">Estudos Realizados</SelectItem>
            <SelectItem value="engagementRate">Taxa de Engajamento</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle className="text-lg">Disciplinas Mais Estudadas</CardTitle>
          <p className="text-sm text-mn-muted mt-1">
            Top 10 disciplinas com maior engajamento (dados agregados)
          </p>
        </CardHeader>
        <CardContent>
          <ContentAnalysisChart data={mockContentAnalysis.slice(0, 10)} metric={metric} />
        </CardContent>
      </Card>

      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle className="text-lg">Detalhamento por Disciplina</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockContentAnalysis.map((item) => (
              <div
                key={item.discipline}
                className="flex items-center justify-between p-4 border border-mn-border-light rounded-lg"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-mn-text">{item.discipline}</h3>
                    <Badge variant="outline">{item.area}</Badge>
                    {item.trend === "up" && (
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    )}
                    {item.trend === "down" && (
                      <TrendingDown className="w-4 h-4 text-red-600" />
                    )}
                    {item.trend === "stable" && (
                      <Minus className="w-4 h-4 text-mn-muted" />
                    )}
                  </div>
                  <p className="text-sm text-mn-muted mt-1">
                    {item.studyCount.toLocaleString("pt-BR")} estudos realizados
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold text-mn-text">
                    {item.engagementRate.toFixed(1)}%
                  </p>
                  <p className="text-xs text-mn-muted">Taxa de engajamento</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
