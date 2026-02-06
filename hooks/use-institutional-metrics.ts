import { useState, useEffect } from "react"
import { mockInstitutionalMetrics, mockEngagementData, type EngagementDataPoint } from "@/lib/mocks/institutional"

export interface MetricsFilters {
  startDate?: string
  endDate?: string
  groupId?: string
}

export function useInstitutionalMetrics(filters?: MetricsFilters) {
  const [metrics, setMetrics] = useState(mockInstitutionalMetrics)
  const [engagementData, setEngagementData] = useState<EngagementDataPoint[]>(mockEngagementData)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // TODO: Implementar busca real de métricas com filtros
    setIsLoading(false)
  }, [filters])

  const compareWithPreviousPeriod = (current: number, previous: number) => {
    if (previous === 0) return 0
    return ((current - previous) / previous) * 100
  }

  return {
    metrics,
    engagementData,
    isLoading,
    compareWithPreviousPeriod,
  }
}
