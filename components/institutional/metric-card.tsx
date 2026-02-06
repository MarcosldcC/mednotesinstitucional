"use client"

import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface MetricCardProps {
  title: string
  value: string | number
  change?: number
  icon: LucideIcon
  description?: string
  className?: string
}

export function MetricCard({ title, value, change, icon: Icon, description, className }: MetricCardProps) {
  const formattedValue = typeof value === "number" ? value.toLocaleString("pt-BR") : value
  const hasPositiveChange = change !== undefined && change >= 0

  return (
    <Card className={cn("bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-mn-muted">{title}</CardTitle>
        <div className="p-2 rounded-lg bg-mn-green-900/10">
          <Icon className="w-5 h-5 text-mn-green-900" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="text-3xl font-bold text-mn-text">{formattedValue}</div>
          {change !== undefined && (
            <div className="flex items-center gap-1">
              {hasPositiveChange ? (
                <TrendingUp className="w-4 h-4 text-green-600" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-600" />
              )}
              <span className={cn("text-sm", hasPositiveChange ? "text-green-600" : "text-red-600")}>
                {hasPositiveChange ? "+" : ""}
                {change.toFixed(1)}%
              </span>
              <span className="text-sm text-mn-muted">vs período anterior</span>
            </div>
          )}
          {description && <p className="text-sm text-mn-muted mt-2">{description}</p>}
        </div>
      </CardContent>
    </Card>
  )
}
