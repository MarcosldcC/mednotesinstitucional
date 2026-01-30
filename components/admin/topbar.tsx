"use client"

import { useState } from "react"
import { Bell, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function AdminTopbar() {
  const [searchQuery, setSearchQuery] = useState("")

  return (
    <header className="sticky top-0 z-30 h-16 bg-mn-surface border-b border-mn-border-light flex items-center justify-center px-4 lg:px-6">
      <div className="flex items-center gap-3 w-full max-w-md">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mn-muted" />
          <Input
            placeholder="Buscar..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-mn-surface-alt border-mn-border-light"
          />
        </div>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="relative p-2 rounded-lg hover:bg-mn-surface-alt transition-colors"
              aria-label="Notificações"
            >
              <Bell className="w-5 h-5 text-mn-muted" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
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
      </div>
    </header>
  )
}
