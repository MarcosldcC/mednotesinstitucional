"use client"

import { useState, useEffect, useCallback } from "react"

const STORAGE_KEY = "mednotes-study-categories"

const DEFAULT_CATEGORIES = [
  "Cardiologia",
  "Emergência",
  "Endocrinologia",
  "Neurologia",
  "Pneumologia",
  "Pediatria",
  "Obstetrícia",
  "Geriatria",
]

export function getStudyCategories(): string[] {
  if (typeof window === "undefined") return DEFAULT_CATEGORIES
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_CATEGORIES
    const parsed = JSON.parse(raw) as string[]
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CATEGORIES
  } catch {
    return DEFAULT_CATEGORIES
  }
}

export function saveStudyCategories(categories: string[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories))
  } catch {
    // ignore
  }
}

export function addStudyCategory(name: string): string[] {
  const trimmed = name.trim()
  if (!trimmed) return getStudyCategories()
  const current = getStudyCategories()
  if (current.includes(trimmed)) return current
  const next = [...current, trimmed].sort()
  saveStudyCategories(next)
  return next
}

export function useStudyCategories() {
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES)

  useEffect(() => {
    setCategories(getStudyCategories())
  }, [])

  const addCategory = useCallback((name: string) => {
    const next = addStudyCategory(name)
    setCategories(next)
    return next
  }, [])

  const saveCategories = useCallback((list: string[]) => {
    saveStudyCategories(list)
    setCategories(list)
  }, [])

  const refresh = useCallback(() => {
    setCategories(getStudyCategories())
  }, [])

  return { categories, addCategory, saveCategories, refresh }
}
