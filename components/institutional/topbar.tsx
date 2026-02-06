"use client"

import { useRouter } from "next/navigation"
import { Bell, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/lib/auth-context"
import { useInstitutionalAlerts } from "@/hooks/use-institutional-alerts"
import Link from "next/link"

export function InstitutionalTopbar() {
  const router = useRouter()
  const { user, logout } = useAuth()
  const { alerts, unreadCount, markAsRead } = useInstitutionalAlerts()

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const institutionName = user?.institutionName || "Instituição"

  return (
    <header className="sticky top-0 z-30 h-16 bg-mn-surface border-b border-mn-border-light flex items-center justify-between px-4 pl-16 lg:pl-6 lg:pr-6">
      {/* Institution Name */}
      <span className="text-sm font-medium text-mn-green-900">
        Visão Institucional - {institutionName}
      </span>

      <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
        {/* User Name */}
        <span className="hidden md:block text-sm text-mn-text whitespace-nowrap">
          Olá, <span className="font-medium">{user?.name || "Coordenador"}</span>
        </span>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="relative p-1.5 sm:p-2 rounded-lg hover:bg-mn-surface-alt transition-colors"
              aria-label="Alertas"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-mn-muted" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-2 h-2 bg-red-500 rounded-full" />
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72 sm:w-80">
            <div className="p-3 border-b border-mn-border-light flex items-center justify-between">
              <h4 className="font-semibold text-mn-text">Alertas</h4>
              {unreadCount > 0 && (
                <Link
                  href="/alertas"
                  className="text-xs text-mn-green-900 hover:underline"
                  onClick={() => markAsRead("all")}
                >
                  Ver todos
                </Link>
              )}
            </div>
            <div className="py-2 max-h-96 overflow-y-auto">
              {alerts.slice(0, 5).map((alert) => (
                <DropdownMenuItem
                  key={alert.id}
                  className="p-3 cursor-pointer"
                  onClick={() => markAsRead(alert.id)}
                >
                  <div className="w-full">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm text-mn-text font-medium">{alert.title}</p>
                      {!alert.read && (
                        <span className="w-2 h-2 bg-mn-green-900 rounded-full mt-1 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-mn-muted mt-1">{alert.message}</p>
                    <p className="text-xs text-mn-muted mt-1">
                      {new Date(alert.createdAt).toLocaleDateString("pt-BR", {
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </DropdownMenuItem>
              ))}
              {alerts.length === 0 && (
                <div className="p-3 text-center text-sm text-mn-muted">
                  Nenhum alerta no momento
                </div>
              )}
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Logout */}
        <Button
          variant="ghost"
          size="icon"
          onClick={handleLogout}
          className="text-mn-muted hover:text-red-600 hover:bg-red-50 h-8 w-8 sm:h-9 sm:w-9"
          title="Sair"
        >
          <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
        </Button>
      </div>
    </header>
  )
}
