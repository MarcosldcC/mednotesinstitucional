"use client"

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"

interface EngagementChartProps {
  data: Array<{
    date: string
    engajamento: number
    alunosAtivos?: number
  }>
  showActiveStudents?: boolean
}

export function EngagementChart({ data, showActiveStudents = false }: EngagementChartProps) {
  return (
    <ChartContainer
      config={{
        engajamento: { label: "Taxa de Engajamento (%)", color: "var(--mn-green-900)" },
        alunosAtivos: { label: "Alunos Ativos", color: "var(--mn-green-700)" },
      }}
      className="h-80 w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-mn-border-light" />
          <XAxis
            dataKey="date"
            tick={{ fill: "var(--mn-muted)", fontSize: 12 }}
            tickFormatter={(value) => {
              const date = new Date(value)
              return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
            }}
          />
          <YAxis
            tick={{ fill: "var(--mn-muted)", fontSize: 12 }}
            domain={[0, 100]}
            label={{ value: "%", angle: -90, position: "insideLeft", fill: "var(--mn-muted)" }}
          />
          <ChartTooltip
            content={<ChartTooltipContent />}
            labelFormatter={(value) => {
              const date = new Date(value)
              return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })
            }}
          />
          <Line
            type="monotone"
            dataKey="engajamento"
            stroke="var(--mn-green-900)"
            strokeWidth={2}
            dot={{ fill: "var(--mn-green-900)", r: 4 }}
            name="Taxa de Engajamento"
          />
          {showActiveStudents && (
            <Line
              type="monotone"
              dataKey="alunosAtivos"
              stroke="var(--mn-green-700)"
              strokeWidth={2}
              dot={{ fill: "var(--mn-green-700)", r: 4 }}
              name="Alunos Ativos"
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
