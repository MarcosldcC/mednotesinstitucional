"use client"

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"

interface ContentAnalysisChartProps {
  data: Array<{
    discipline: string
    studyCount: number
    engagementRate: number
  }>
  metric?: "studyCount" | "engagementRate"
}

export function ContentAnalysisChart({ data, metric = "studyCount" }: ContentAnalysisChartProps) {
  const config = {
    studyCount: { label: "Estudos Realizados", color: "var(--mn-green-900)" },
    engagementRate: { label: "Taxa de Engajamento (%)", color: "var(--mn-green-800)", domain: [0, 100] },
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
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" className="stroke-mn-border-light" />
          <XAxis
            type="number"
            tick={{ fill: "var(--mn-muted)", fontSize: 12 }}
            domain={metric === "engagementRate" ? [0, 100] : undefined}
            label={metric === "engagementRate" ? { value: "%", position: "insideBottom", fill: "var(--mn-muted)" } : undefined}
          />
          <YAxis
            type="category"
            dataKey="discipline"
            tick={{ fill: "var(--mn-muted)", fontSize: 12 }}
            width={150}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Bar
            dataKey={metric}
            fill={currentConfig.color}
            radius={[0, 4, 4, 0]}
            name={currentConfig.label}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
