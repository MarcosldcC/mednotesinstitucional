"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Bell, Search, LogOut, HelpCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { useTutorial } from "@/lib/tutorial-context"

export function AdminTopbar() {
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()
  const { restartTutorial } = useTutorial()
  const userName = "Marcos" // TODO: Pegar do contexto de autenticação

  const handleLogout = () => {
    // TODO: Implementar logout real
    router.push("/login")
  }

  return (
    <header className="sticky top-0 z-30 h-16 bg-mn-surface border-b border-mn-border-light flex items-center justify-between px-4 pl-16 lg:pl-6 lg:pr-6">
      {/* Title */}
      <span className="text-sm font-medium text-mn-green-900">
        Painel Administrativo
      </span>

      <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
        {/* Search - responsivo */}
        <div className="relative w-32 sm:w-48 md:w-64 lg:w-80" data-tour="topbar-search">
          <Search className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mn-muted" />
          <Input
            placeholder="Buscar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 sm:pl-10 bg-mn-surface-alt border-mn-border-light text-sm"
          />
        </div>

        {/* Tutorial - Ver novamente */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={restartTutorial}
                className="text-mn-muted hover:text-mn-green-900 hover:bg-mn-green-50 h-8 w-8 sm:h-9 sm:w-9"
                title="Ver tutorial novamente"
              >
                <HelpCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Ver tutorial novamente</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {/* User Name - responsivo */}
        <span className="hidden md:block text-sm text-mn-text whitespace-nowrap" data-tour="topbar-user">
          Olá, <span className="font-medium">{userName}</span>
        </span>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              data-tour="topbar-notifications"
              className="relative p-1.5 sm:p-2 rounded-lg hover:bg-mn-surface-alt transition-colors"
              aria-label="Notificações"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5 text-mn-muted" />
              <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72 sm:w-80">
            <div className="p-3 border-b border-mn-border-light">
              <h4 className="font-semibold text-mn-text">Notificações</h4>
            </div>
            <div className="py-2">
              <DropdownMenuItem className="p-3 cursor-pointer">
                <div>
                  <p className="text-sm text-mn-text">Novo usuário cadastrado</p>
                  <p className="text-xs text-mn-muted">Há 5 minutos</p>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem className="p-3 cursor-pointer">
                <div>
                  <p className="text-sm text-mn-text">Algoritmo atualizado</p>
                  <p className="text-xs text-mn-muted">Há 1 hora</p>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem className="p-3 cursor-pointer">
                <div>
                  <p className="text-sm text-mn-text">Nova conversa de suporte</p>
                  <p className="text-xs text-mn-muted">Há 2 horas</p>
                </div>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Logout */}
        <Button
          variant="ghost"
          size="icon"
          data-tour="topbar-logout"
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
