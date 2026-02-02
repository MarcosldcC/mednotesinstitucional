"use client"

import React, { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { AdminSidebar } from "@/components/admin/sidebar"
import { AdminTopbar } from "@/components/admin/topbar"
import { TutorialOverlay } from "@/components/tutorial/tutorial-overlay"
import { AuthProvider, useAuth } from "@/lib/auth-context"
import { TutorialProvider } from "@/lib/tutorial-context"

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { isAuthenticated, isLoading } = useAuth()

  const publicPages = ["/login"]
  const isPublicPage = publicPages.includes(pathname)

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !isPublicPage) {
      router.replace("/login")
    }
  }, [isLoading, isAuthenticated, isPublicPage, router])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-mn-surface-alt flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-mn-green-900 border-t-transparent rounded-full" />
      </div>
    )
  }

  if (isPublicPage) {
    return <>{children}</>
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-mn-surface-alt flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-mn-green-900 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-mn-muted">Redirecionando para login...</p>
        </div>
      </div>
    )
  }

  return (
    <TutorialProvider>
      <div className="min-h-screen bg-mn-surface-alt">
        <AdminSidebar />
        <div className="lg:ml-64">
          <AdminTopbar />
          <main className="p-4 lg:p-6" data-tour="main-content">
            {children}
          </main>
        </div>
      </div>
      <TutorialOverlay />
    </TutorialProvider>
  )
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AuthProvider>
  )
}
