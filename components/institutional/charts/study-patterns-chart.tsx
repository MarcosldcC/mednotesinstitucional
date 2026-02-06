"use client"

import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from "recharts"

interface StudyPatternsChartProps {
  data: Array<{
    hour: string
    studyTime: number
  }>
}

export function StudyPatternsChart({ data }: StudyPatternsChartProps) {
  return (
    <ChartContainer
      config={{
        studyTime: { label: "Tempo de Estudo (min)", color: "var(--mn-green-900)" },
      }}
      className="h-80 w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
          <defs>
            <linearGradient id="colorStudyTime" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="var(--mn-green-900)" stopOpacity={0.8} />
              <stop offset="95%" stopColor="var(--mn-green-900)" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-mn-border-light" />
          <XAxis dataKey="hour" tick={{ fill: "var(--mn-muted)", fontSize: 12 }} />
          <YAxis tick={{ fill: "var(--mn-muted)", fontSize: 12 }} />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Area
            type="monotone"
            dataKey="studyTime"
            stroke="var(--mn-green-900)"
            fill="url(#colorStudyTime)"
            name="Tempo de Estudo"
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
