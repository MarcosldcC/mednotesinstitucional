"use client"

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"

interface GroupComparisonChartProps {
  data: Array<{
    name: string
    engajamento: number
    tempoMedio?: number
    alunosAtivos?: number
  }>
  metric?: "engajamento" | "tempoMedio" | "alunosAtivos"
}

export function GroupComparisonChart({ data, metric = "engajamento" }: GroupComparisonChartProps) {
  const config = {
    engajamento: { label: "Taxa de Engajamento (%)", color: "var(--mn-green-900)", domain: [0, 100] },
    tempoMedio: { label: "Tempo Médio (h/semana)", color: "var(--mn-green-800)", domain: [0, "auto"] },
    alunosAtivos: { label: "Alunos Ativos", color: "var(--mn-green-700)", domain: [0, "auto"] },
  }

  const currentConfig = config[metric]

  return (
    <ChartContainer
      config={{
        [metric]: { label: currentConfig.label, color: currentConfig.color },
      }}
      className="h-80 w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-mn-border-light" />
          <XAxis
            dataKey="name"
            tick={{ fill: "var(--mn-muted)", fontSize: 12 }}
            angle={-45}
            textAnchor="end"
            height={80}
          />
          <YAxis
            tick={{ fill: "var(--mn-muted)", fontSize: 12 }}
            domain={currentConfig.domain}
            label={{ value: metric === "engajamento" ? "%" : "", angle: -90, position: "insideLeft", fill: "var(--mn-muted)" }}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar
            dataKey={metric}
            fill={currentConfig.color}
            radius={[4, 4, 0, 0]}
            name={currentConfig.label}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
