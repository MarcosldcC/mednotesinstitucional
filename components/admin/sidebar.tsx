"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  LayoutDashboard,
  Users,
  FileText,
  ShoppingBag,
  CreditCard,
  DollarSign,
  Bell,
  HeadphonesIcon,
  FileSearch,
  LogOut,
  Menu,
  X,
  Globe,
  Zap,
  Building2,
  Tag,
  Activity,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/usuarios", label: "Usuários", icon: Users },
  { href: "/algoritmos", label: "Algoritmos", icon: FileText },
  { href: "/modo-plantao", label: "Modo Plantão", icon: Zap },
  { href: "/saude-tempo-real", label: "Saúde em Tempo Real", icon: Activity },
  { href: "/marketplace", label: "Marketplace", icon: ShoppingBag },
  { href: "/planos", label: "Planos", icon: CreditCard },
  { href: "/instituicoes", label: "Instituições", icon: Building2 },
  { href: "/cupons", label: "Cupons", icon: Tag },
  { href: "/financeiro", label: "Financeiro", icon: DollarSign },
  { href: "/notificacoes", label: "Notificações", icon: Bell },
  { href: "/suporte", label: "Suporte", icon: HeadphonesIcon },
  { href: "/marketing", label: "Site de Marketing", icon: Globe },
  { href: "/auditoria", label: "Auditoria", icon: FileSearch },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { logout } = useAuth()
  const [isMobileOpen, setIsMobileOpen] = useState(false)
  const [showLogoutDialog, setShowLogoutDialog] = useState(false)

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  return (
    <>
      {/* Mobile Menu Button - fora do sidebar (só quando fechado) */}
      <button
        type="button"
        className={cn(
          "lg:hidden fixed top-3 left-4 z-50 p-2 bg-mn-green-900 text-mn-surface rounded-lg transition-opacity",
          isMobileOpen ? "opacity-0 pointer-events-none" : "opacity-100"
        )}
        onClick={() => setIsMobileOpen(true)}
        aria-label="Abrir menu"
      >
        <Menu size={24} />
      </button>

      {/* Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        data-tour="sidebar"
        className={cn(
          "fixed top-0 left-0 z-40 h-screen w-64 bg-mn-green-900 transition-transform duration-300 lg:translate-x-0",
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo + botão fechar (mobile) */}
          <div className="flex items-center justify-between p-6 border-b border-mn-surface/10">
            <Link href="/dashboard" className="flex items-center gap-2" onClick={() => setIsMobileOpen(false)}>
              <img src="/images/mednoteslogo.svg" alt="MedNotes" className="h-8 w-auto" />
            </Link>
            <button
              type="button"
              className="lg:hidden p-2 -mr-2 text-mn-surface hover:bg-mn-green-800 rounded-lg"
              onClick={() => setIsMobileOpen(false)}
              aria-label="Fechar menu"
            >
              <X size={24} />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto overflow-x-hidden sidebar-nav-scroll">
            {navItems.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
              const tourId = "sidebar-" + item.href.slice(1).replace(/\//g, "-") || "dashboard"
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-tour={tourId}
                  onClick={() => setIsMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                    isActive
                      ? "bg-mn-surface text-mn-green-900"
                      : "text-mn-surface/70 hover:bg-mn-green-800 hover:text-mn-surface"
                  )}
                >
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </Link>
              )
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-mn-surface/10">
            <button
              type="button"
              data-tour="sidebar-sair"
              onClick={() => setShowLogoutDialog(true)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-mn-surface/70 hover:bg-mn-green-800 hover:text-mn-surface transition-all w-full"
            >
              <LogOut className="w-5 h-5" />
              Sair
            </button>
          </div>
        </div>
      </aside>

      {/* Logout Confirmation Dialog */}
      <AlertDialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Deseja sair do sistema?</AlertDialogTitle>
            <AlertDialogDescription>
              Você será desconectado e redirecionado para a tela de login.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleLogout} className="bg-mn-green-900 hover:bg-mn-green-800">
              Sair
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
