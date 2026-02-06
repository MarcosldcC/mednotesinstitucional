"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { mockGroups, mockLinkedStudentGroups, type Group, type LinkedStudentGroup } from "@/lib/mocks/institutional"

interface InstitutionalContextType {
  institutionId: string
  institutionName: string
  groups: Group[]
  linkedStudentGroups: LinkedStudentGroup[]
  selectedGroupId?: string
  setSelectedGroupId: (id?: string) => void
  isLoading: boolean
}

const InstitutionalContext = createContext<InstitutionalContextType | undefined>(undefined)

export function InstitutionalProvider({ children }: { children: React.ReactNode }) {
  const [institutionId] = useState("1") // TODO: Pegar do auth context
  const [institutionName] = useState("Faculdade de Medicina UFMG") // TODO: Pegar do auth context
  const [groups, setGroups] = useState<Group[]>(mockGroups)
  const [linkedStudentGroups] = useState<LinkedStudentGroup[]>(mockLinkedStudentGroups)
  const [selectedGroupId, setSelectedGroupId] = useState<string | undefined>()
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // TODO: Buscar turmas da instituição do backend
    setIsLoading(false)
  }, [institutionId])

  return (
    <InstitutionalContext.Provider
      value={{
        institutionId,
        institutionName,
        groups,
        linkedStudentGroups,
        selectedGroupId,
        setSelectedGroupId,
        isLoading,
      }}
    >
      {children}
    </InstitutionalContext.Provider>
  )
}

export function useInstitutional() {
  const context = useContext(InstitutionalContext)
  if (context === undefined) {
    throw new Error("useInstitutional must be used within an InstitutionalProvider")
  }
  return context
}
