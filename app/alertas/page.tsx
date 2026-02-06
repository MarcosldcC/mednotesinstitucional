"use client"

import { Bell, CheckCircle2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useInstitutionalAlerts } from "@/hooks/use-institutional-alerts"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

export default function AlertsPage() {
  const { alerts, markAsRead, markAllAsRead, unreadCount } = useInstitutionalAlerts()

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case "high":
        return <Badge className="bg-red-100 text-red-800">Alta</Badge>
      case "medium":
        return <Badge className="bg-yellow-100 text-yellow-800">Média</Badge>
      case "low":
        return <Badge className="bg-blue-100 text-blue-800">Baixa</Badge>
      default:
        return null
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-mn-text">Alertas</h1>
          <p className="text-mn-muted mt-2">
            Alertas automáticos sobre mudanças significativas no engajamento e padrões de uso
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="outline" onClick={markAllAsRead}>
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Marcar todos como lidos
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {alerts.map((alert) => (
          <Card
            key={alert.id}
            className={`bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md ${
              !alert.read ? "border-l-4 border-l-mn-green-900" : ""
            }`}
          >
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Bell className={`w-5 h-5 ${!alert.read ? "text-mn-green-900" : "text-mn-muted"}`} />
                    <h3 className="font-semibold text-mn-text">{alert.title}</h3>
                    {getSeverityBadge(alert.severity)}
                    {!alert.read && (
                      <Badge className="bg-mn-green-900 text-mn-surface">Novo</Badge>
                    )}
                  </div>
                  <p className="text-mn-muted mb-3">{alert.message}</p>
                  <p className="text-xs text-mn-muted">
                    {format(new Date(alert.createdAt), "PPP 'às' HH:mm", { locale: ptBR })}
                  </p>
                </div>
                {!alert.read && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => markAsRead(alert.id)}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Marcar como lido
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {alerts.length === 0 && (
          <Card className="bg-mn-surface border-mn-border">
            <CardContent className="p-12 text-center">
              <Bell className="w-12 h-12 text-mn-muted mx-auto mb-4" />
              <p className="text-mn-muted">Nenhum alerta no momento</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
