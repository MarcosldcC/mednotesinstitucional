"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"

export default function AdminHomePage() {
  const router = useRouter()
  const { isAuthenticated, isLoading } = useAuth()

  useEffect(() => {
    if (isLoading) return
    router.replace(isAuthenticated ? "/dashboard" : "/login")
  }, [isAuthenticated, isLoading, router])

  return (
    <div className="min-h-screen bg-mn-surface-alt flex items-center justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-mn-green-900 border-t-transparent rounded-full" />
    </div>
  )
}
