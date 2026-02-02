"use client"

import React, { createContext, useContext, useState, useCallback, useEffect } from "react"
import { usePathname } from "next/navigation"
import { TUTORIAL_STORAGE_KEY } from "./tutorial-steps"

type TutorialContextType = {
  isTutorialActive: boolean
  runTutorial: boolean
  setRunTutorial: (v: boolean) => void
  skipTutorial: () => void
  completeTutorial: () => void
  restartTutorial: () => void
}

const TutorialContext = createContext<TutorialContextType | null>(null)

function hasSeenTutorial(): boolean {
  if (typeof window === "undefined") return true
  return localStorage.getItem(TUTORIAL_STORAGE_KEY) === "true"
}

export function TutorialProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [runTutorial, setRunTutorial] = useState(false)
  const [isTutorialActive, setIsTutorialActive] = useState(false)

  useEffect(() => {
    if (!hasSeenTutorial() && pathname && !pathname.startsWith("/login")) {
      setRunTutorial(true)
      setIsTutorialActive(true)
    }
  }, [pathname])

  const skipTutorial = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(TUTORIAL_STORAGE_KEY, "true")
    }
    setRunTutorial(false)
    setIsTutorialActive(false)
  }, [])

  const completeTutorial = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(TUTORIAL_STORAGE_KEY, "true")
    }
    setRunTutorial(false)
    setIsTutorialActive(false)
  }, [])

  const restartTutorial = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(TUTORIAL_STORAGE_KEY)
    }
    setRunTutorial(true)
    setIsTutorialActive(true)
  }, [])

  return (
    <TutorialContext.Provider
      value={{
        isTutorialActive,
        runTutorial,
        setRunTutorial,
        skipTutorial,
        completeTutorial,
        restartTutorial,
      }}
    >
      {children}
    </TutorialContext.Provider>
  )
}

export function useTutorial() {
  const ctx = useContext(TutorialContext)
  if (!ctx) {
    throw new Error("useTutorial must be used within TutorialProvider")
  }
  return ctx
}
