"use client"

import React, { useEffect } from "react"
import { usePathname, useRouter } from "next/navigation"
import { InstitutionalSidebar } from "@/components/institutional/sidebar"
import { InstitutionalTopbar } from "@/components/institutional/topbar"
import { AuthProvider, useAuth } from "@/lib/auth-context"
import { InstitutionalProvider } from "@/lib/institutional-context"

function InstitutionalLayoutContent({ children }: { children: React.ReactNode }) {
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
    <InstitutionalProvider>
      <div className="min-h-screen bg-mn-surface-alt">
        <InstitutionalSidebar />
        <div className="lg:ml-64">
          <InstitutionalTopbar />
          <main className="p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </InstitutionalProvider>
  )
}

export function InstitutionalShell({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <InstitutionalLayoutContent>{children}</InstitutionalLayoutContent>
    </AuthProvider>
  )
}
