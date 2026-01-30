"use client"

import { useState, useEffect } from "react"
import { Save, Globe, Type, MessageSquare, ListOrdered, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  defaultMarketingContent,
  getMarketingContentFromStorage,
  MARKETING_STORAGE_KEY,
  type MarketingContent,
  type HeroContent,
  type PillarContent,
  type StepContent,
  type TestimonialContent,
} from "@/lib/marketing-content"

function saveContent(data: MarketingContent) {
  if (typeof window === "undefined") return
  localStorage.setItem(MARKETING_STORAGE_KEY, JSON.stringify(data))
}

export default function AdminMarketingPage() {
  const [content, setContent] = useState<MarketingContent>(defaultMarketingContent)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const savedContent = getMarketingContentFromStorage()
    if (savedContent) setContent(savedContent)
  }, [])

  const updateHero = (field: keyof HeroContent, value: string) => {
    setContent((c) => ({ ...c, hero: { ...c.hero, [field]: value } }))
  }

  const updatePillar = (index: number, field: keyof PillarContent, value: string) => {
    setContent((c) => ({
      ...c,
      pillars: c.pillars.map((p, i) => (i === index ? { ...p, [field]: value } : p)),
    }))
  }

  const updateStep = (index: number, field: keyof StepContent, value: string | number) => {
    setContent((c) => ({
      ...c,
      steps: c.steps.map((s, i) =>
        i === index ? { ...s, [field]: field === "number" ? (value as number) : value } : s
      ),
    }))
  }

  const updateTestimonial = (index: number, field: keyof TestimonialContent, value: string) => {
    setContent((c) => ({
      ...c,
      testimonials: c.testimonials.map((t, i) => (i === index ? { ...t, [field]: value } : t)),
    }))
  }

  const handleSave = () => {
    saveContent(content)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-mn-text">Site de Marketing</h1>
          <p className="text-mn-muted">
            Edite os textos e informações exibidos no site público (landing page)
          </p>
        </div>
        <Button
          className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
          onClick={handleSave}
        >
          <Save className="w-4 h-4 mr-2" />
          Salvar alterações
        </Button>
      </div>

      {saved && (
        <div className="rounded-lg bg-green-50 border border-green-200 text-green-800 px-4 py-3 text-sm">
          Conteúdo salvo. As alterações aparecem no site público (landing) ao recarregar a página.
        </div>
      )}

      {/* Hero */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Type className="w-5 h-5" />
            Hero (topo da página)
          </CardTitle>
          <p className="text-sm text-mn-muted">Título, subtítulo e botões da primeira seção</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Título principal</Label>
            <Input
              value={content.hero.title}
              onChange={(e) => updateHero("title", e.target.value)}
              className="mt-1"
              placeholder="Ex: Inteligência Clínica Baseada em Evidências"
            />
          </div>
          <div>
            <Label>Subtítulo</Label>
            <Textarea
              value={content.hero.subtitle}
              onChange={(e) => updateHero("subtitle", e.target.value)}
              className="mt-1"
              rows={3}
              placeholder="Descrição curta do app"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>Texto do botão principal</Label>
              <Input
                value={content.hero.ctaPrimary}
                onChange={(e) => updateHero("ctaPrimary", e.target.value)}
                className="mt-1"
                placeholder="Ex: Baixar App"
              />
            </div>
            <div>
              <Label>Texto do botão secundário</Label>
              <Input
                value={content.hero.ctaSecondary}
                onChange={(e) => updateHero("ctaSecondary", e.target.value)}
                className="mt-1"
                placeholder="Ex: Ver Planos"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pilares */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5" />
            Os 4 Pilares do MedNotes
          </CardTitle>
          <p className="text-sm text-mn-muted">Título e descrição de cada card na seção de pilares</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {content.pillars.map((pillar, index) => (
            <div key={index} className="p-4 rounded-lg border border-mn-border-light space-y-3">
              <h4 className="font-medium text-mn-text">Pilar {index + 1}</h4>
              <div>
                <Label>Título</Label>
                <Input
                  value={pillar.title}
                  onChange={(e) => updatePillar(index, "title", e.target.value)}
                  className="mt-1"
                  placeholder="Ex: Casos Clínicos"
                />
              </div>
              <div>
                <Label>Descrição</Label>
                <Textarea
                  value={pillar.description}
                  onChange={(e) => updatePillar(index, "description", e.target.value)}
                  className="mt-1"
                  rows={2}
                  placeholder="Descrição do pilar"
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Como Funciona */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListOrdered className="w-5 h-5" />
            Como Funciona
          </CardTitle>
          <p className="text-sm text-mn-muted">Os 4 passos exibidos na seção &quot;Como Funciona&quot;</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {content.steps.map((step, index) => (
            <div key={index} className="p-4 rounded-lg border border-mn-border-light space-y-3">
              <h4 className="font-medium text-mn-text">Passo {step.number}</h4>
              <div>
                <Label>Título</Label>
                <Input
                  value={step.title}
                  onChange={(e) => updateStep(index, "title", e.target.value)}
                  className="mt-1"
                  placeholder="Ex: Baixe o App"
                />
              </div>
              <div>
                <Label>Descrição</Label>
                <Input
                  value={step.description}
                  onChange={(e) => updateStep(index, "description", e.target.value)}
                  className="mt-1"
                  placeholder="Descrição curta"
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Depoimentos */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5" />
            Depoimentos
          </CardTitle>
          <p className="text-sm text-mn-muted">O que dizem os médicos — nome, cargo e texto</p>
        </CardHeader>
        <CardContent className="space-y-6">
          {content.testimonials.map((t, index) => (
            <div key={index} className="p-4 rounded-lg border border-mn-border-light space-y-3">
              <h4 className="font-medium text-mn-text">Depoimento {index + 1}</h4>
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <Label>Nome</Label>
                  <Input
                    value={t.name}
                    onChange={(e) => updateTestimonial(index, "name", e.target.value)}
                    className="mt-1"
                    placeholder="Ex: Dr. Rafael Martins"
                  />
                </div>
                <div>
                  <Label>Cargo / Especialidade</Label>
                  <Input
                    value={t.role}
                    onChange={(e) => updateTestimonial(index, "role", e.target.value)}
                    className="mt-1"
                    placeholder="Ex: Médico Emergencista"
                  />
                </div>
              </div>
              <div>
                <Label>Texto do depoimento</Label>
                <Textarea
                  value={t.content}
                  onChange={(e) => updateTestimonial(index, "content", e.target.value)}
                  className="mt-1"
                  rows={3}
                  placeholder="Citação do depoimento"
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* CTA final */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            CTA final (antes do formulário de contato)
          </CardTitle>
          <p className="text-sm text-mn-muted">Título, subtítulo e botões da última seção de conversão</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Título</Label>
            <Input
              value={content.ctaTitle}
              onChange={(e) => setContent((c) => ({ ...c, ctaTitle: e.target.value }))}
              className="mt-1"
              placeholder="Ex: Pronto para Evoluir sua Prática?"
            />
          </div>
          <div>
            <Label>Subtítulo</Label>
            <Textarea
              value={content.ctaSubtitle}
              onChange={(e) => setContent((c) => ({ ...c, ctaSubtitle: e.target.value }))}
              className="mt-1"
              rows={2}
              placeholder="Texto de apoio"
            />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>Botão principal</Label>
              <Input
                value={content.ctaButtonPrimary}
                onChange={(e) => setContent((c) => ({ ...c, ctaButtonPrimary: e.target.value }))}
                className="mt-1"
                placeholder="Ex: Baixar Grátis"
              />
            </div>
            <div>
              <Label>Botão secundário</Label>
              <Input
                value={content.ctaButtonSecondary}
                onChange={(e) => setContent((c) => ({ ...c, ctaButtonSecondary: e.target.value }))}
                className="mt-1"
                placeholder="Ex: Ver Planos"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
