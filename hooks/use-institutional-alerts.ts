import { useState, useEffect } from "react"
import { mockAlerts, type Alert } from "@/lib/mocks/institutional"

export function useInstitutionalAlerts() {
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // TODO: Implementar busca real de alertas
    setIsLoading(false)
  }, [])

  const markAsRead = (alertId: string) => {
    if (alertId === "all") {
      markAllAsRead()
      return
    }
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, read: true } : a)))
  }

  const markAllAsRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, read: true })))
  }

  const unreadCount = alerts.filter((a) => !a.read).length

  return {
    alerts,
    isLoading,
    markAsRead,
    markAllAsRead,
    unreadCount,
  }
}
