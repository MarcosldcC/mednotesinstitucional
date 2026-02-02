"use client"

import { useState, useMemo } from "react"
import { Plus, Trash2, GripVertical } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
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
import { mockFaqs } from "@/lib/mocks"

type FaqWithCategory = (typeof mockFaqs)[0] & { category?: string }

const defaultCategories = ["Assinatura", "Conteúdo", "Suporte", "Outros"]

export default function SuportePage() {
  const [faqs, setFaqs] = useState<FaqWithCategory[]>(
    mockFaqs.map((f) => ({ ...f, category: (f as FaqWithCategory).category ?? "Outros" }))
  )
  const [categories, setCategories] = useState<string[]>(() => {
    const cats = new Set<string>(defaultCategories)
    mockFaqs.forEach((f) => {
      const c = (f as FaqWithCategory).category
      if (c) cats.add(c)
    })
    return Array.from(cats)
  })
  const [newFaq, setNewFaq] = useState({
    question: "",
    answer: "",
    category: "",
    newCategory: "",
  })
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [showNewCategoryInput, setShowNewCategoryInput] = useState(false)
  const [faqToDelete, setFaqToDelete] = useState<string | null>(null)

  const filteredFaqs = useMemo(() => {
    if (categoryFilter === "all") return faqs
    return faqs.filter((f) => (f.category ?? "Outros") === categoryFilter)
  }, [faqs, categoryFilter])

  const addFaq = () => {
    if (!newFaq.question || !newFaq.answer) return
    let category = newFaq.category
    if (showNewCategoryInput && newFaq.newCategory.trim()) {
      category = newFaq.newCategory.trim()
      if (!categories.includes(category)) {
        setCategories((prev) => [...prev, category].sort())
      }
    } else if (!category) {
      category = "Outros"
    }
    setFaqs([
      ...faqs,
      {
        id: Date.now().toString(),
        question: newFaq.question,
        answer: newFaq.answer,
        category,
        order: faqs.length + 1,
      } as FaqWithCategory,
    ])
    setNewFaq({ question: "", answer: "", category: "", newCategory: "" })
    setShowNewCategoryInput(false)
  }

  const addNewCategory = () => {
    const cat = newFaq.newCategory.trim()
    if (!cat) return
    if (!categories.includes(cat)) {
      setCategories((prev) => [...prev, cat].sort())
    }
    setNewFaq((p) => ({ ...p, category: cat, newCategory: "" }))
    setShowNewCategoryInput(false)
  }

  const removeFaq = (id: string) => {
    setFaqs(faqs.filter((f) => f.id !== id))
    setFaqToDelete(null)
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h1 className="text-2xl font-bold text-mn-text">Suporte</h1>
        <p className="text-mn-muted">Gerencie o FAQ</p>
      </div>

      <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Perguntas Frequentes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Add FAQ Form */}
              <div className="p-4 bg-mn-surface-alt rounded-lg space-y-3">
                <h4 className="font-medium text-mn-text">Adicionar FAQ</h4>
                <Input
                  value={newFaq.question}
                  onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                  placeholder="Pergunta"
                  className="bg-mn-surface border-mn-border-light"
                />
                <Textarea
                  value={newFaq.answer}
                  onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                  placeholder="Resposta"
                  className="bg-mn-surface border-mn-border-light"
                />
                <div className="space-y-2">
                  <label className="text-sm font-medium text-mn-text">Categoria</label>
                  <div className="flex flex-wrap gap-2 items-end">
                    <Select
                      value={showNewCategoryInput ? "__new__" : newFaq.category || "none"}
                      onValueChange={(v) => {
                        if (v === "__new__") {
                          setShowNewCategoryInput(true)
                        } else {
                          setShowNewCategoryInput(false)
                          setNewFaq((p) => ({ ...p, category: v === "none" ? "" : v }))
                        }
                      }}
                    >
                      <SelectTrigger className="w-48 bg-mn-surface border-mn-border-light">
                        <SelectValue placeholder="Selecione a categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Selecione...</SelectItem>
                        {categories.map((cat) => (
                          <SelectItem key={cat} value={cat}>
                            {cat}
                          </SelectItem>
                        ))}
                        <SelectItem value="__new__">+ Criar nova categoria</SelectItem>
                      </SelectContent>
                    </Select>
                    {showNewCategoryInput && (
                      <div className="flex gap-2 items-center">
                        <Input
                          value={newFaq.newCategory}
                          onChange={(e) => setNewFaq((p) => ({ ...p, newCategory: e.target.value }))}
                          placeholder="Nova categoria"
                          className="w-40 bg-mn-surface border-mn-border-light"
                          onKeyDown={(e) => e.key === "Enter" && addNewCategory()}
                        />
                        <Button variant="outline" size="sm" onClick={addNewCategory}>
                          <Plus className="w-4 h-4 mr-1" />
                          Criar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setShowNewCategoryInput(false)
                            setNewFaq((p) => ({ ...p, newCategory: "" }))
                          }}
                        >
                          Cancelar
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                <Button
                  className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                  onClick={addFaq}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar FAQ
                </Button>
              </div>

              {/* FAQ List */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-mn-text">Filtrar por categoria:</label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-48 bg-mn-surface-alt border-mn-border-light">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas</SelectItem>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {filteredFaqs.map((faq) => (
                  <div
                    key={faq.id}
                    className="flex items-start gap-3 p-4 bg-mn-surface-alt rounded-lg"
                  >
                    <GripVertical className="w-5 h-5 text-mn-muted cursor-grab mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-mn-text">{faq.question}</h4>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-mn-green-900/10 text-mn-green-900">
                          {faq.category ?? "Outros"}
                        </span>
                      </div>
                      <p className="text-sm text-mn-muted">{faq.answer}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setFaqToDelete(faq.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

      <AlertDialog open={!!faqToDelete} onOpenChange={(open) => !open && setFaqToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir FAQ</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta pergunta? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => faqToDelete && removeFaq(faqToDelete)}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
