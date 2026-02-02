"use client"

import { useState, useEffect } from "react"
import {
  Save,
  Globe,
  Type,
  MessageSquare,
  ListOrdered,
  Star,
  Send,
  Loader2,
  CheckCircle2,
  Plus,
  Trash2,
  Layout,
  CreditCard,
  Users,
  Mail,
  Upload,
  Instagram,
  Linkedin,
  PanelBottom,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  defaultMarketingContent,
  getMarketingContentFromStorage,
  MARKETING_STORAGE_KEY,
  type MarketingContent,
  type HeroContent,
  type PillarContent,
  type StepContent,
  type TestimonialContent,
  type FeatureContent,
  type PlanContent,
  type PlanFaqContent,
  type ValorContent,
  type TeamMemberContent,
  type SectionVisibility,
  type FooterContent,
  type FooterLink,
} from "@/lib/marketing-content"

function saveContent(data: MarketingContent) {
  if (typeof window === "undefined") return
  localStorage.setItem(MARKETING_STORAGE_KEY, JSON.stringify(data))
}

type PageCategory = "home" | "funcionalidades" | "planos" | "sobre" | "contato" | "footer"

const PAGE_LABELS: Record<PageCategory, string> = {
  home: "Home",
  funcionalidades: "Funcionalidades",
  planos: "Planos",
  sobre: "Sobre Nós",
  contato: "Contato",
  footer: "Footer",
}

export default function AdminMarketingPage() {
  const [selectedPage, setSelectedPage] = useState<PageCategory>("home")
  const [content, setContent] = useState<MarketingContent>(defaultMarketingContent)
  const [saved, setSaved] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const savedContent = getMarketingContentFromStorage()
    if (savedContent) setContent(savedContent)
  }, [])

  const toggleSection = (key: keyof SectionVisibility, checked: boolean) => {
    setContent((c) => ({
      ...c,
      sectionsVisible: { ...c.sectionsVisible, [key]: checked },
    }))
  }

  const updateHero = (field: keyof HeroContent, value: string) => {
    setContent((c) => ({ ...c, hero: { ...c.hero, [field]: value } }))
  }

  const updatePillar = (index: number, field: keyof PillarContent, value: string | boolean) => {
    setContent((c) => ({
      ...c,
      pillars: c.pillars.map((p, i) => (i === index ? { ...p, [field]: value } : p)),
    }))
  }

  const updateStep = (index: number, field: keyof StepContent, value: string | number | boolean) => {
    setContent((c) => ({
      ...c,
      steps: c.steps.map((s, i) =>
        i === index
          ? { ...s, [field]: field === "number" ? (value as number) : field === "enabled" ? (value as boolean) : value }
          : s
      ),
    }))
  }

  const updateTestimonial = (index: number, field: keyof TestimonialContent, value: string | boolean) => {
    setContent((c) => ({
      ...c,
      testimonials: c.testimonials.map((t, i) => (i === index ? { ...t, [field]: value } : t)),
    }))
  }

  const updateFeature = (index: number, field: keyof FeatureContent, value: string | string[] | boolean) => {
    setContent((c) => ({
      ...c,
      features: c.features.map((f, i) =>
        i === index ? { ...f, [field]: value } : f
      ),
    }))
  }

  const updateFeatureBullet = (featIndex: number, bulletIndex: number, value: string) => {
    setContent((c) => ({
      ...c,
      features: c.features.map((f, i) =>
        i === featIndex
          ? {
              ...f,
              bullets: f.bullets.map((b, j) => (j === bulletIndex ? value : b)),
            }
          : f
      ),
    }))
  }

  const addFeatureBullet = (featIndex: number) => {
    setContent((c) => ({
      ...c,
      features: c.features.map((f, i) =>
        i === featIndex ? { ...f, bullets: [...f.bullets, ""] } : f
      ),
    }))
  }

  const removeFeatureBullet = (featIndex: number, bulletIndex: number) => {
    setContent((c) => ({
      ...c,
      features: c.features.map((f, i) =>
        i === featIndex
          ? { ...f, bullets: f.bullets.filter((_, j) => j !== bulletIndex) }
          : f
      ),
    }))
  }

  const updatePlan = (index: number, field: keyof PlanContent, value: string | string[] | boolean | undefined) => {
    setContent((c) => ({
      ...c,
      plans: c.plans.map((p, i) => (i === index ? { ...p, [field]: value } : p)),
    }))
  }

  const updatePlanBenefit = (planIndex: number, benefitIndex: number, value: string) => {
    setContent((c) => ({
      ...c,
      plans: c.plans.map((p, i) =>
        i === planIndex
          ? {
              ...p,
              benefits: p.benefits.map((b, j) => (j === benefitIndex ? value : b)),
            }
          : p
      ),
    }))
  }

  const updatePlanFaq = (index: number, field: keyof PlanFaqContent, value: string | boolean) => {
    setContent((c) => ({
      ...c,
      planosFaqs: c.planosFaqs.map((f, i) => (i === index ? { ...f, [field]: value } : f)),
    }))
  }

  const updateValor = (index: number, field: keyof ValorContent, value: string | boolean) => {
    setContent((c) => ({
      ...c,
      valores: c.valores.map((v, i) => (i === index ? { ...v, [field]: value } : v)),
    }))
  }

  const updateTeamMember = (index: number, field: keyof TeamMemberContent, value: string | boolean) => {
    setContent((c) => ({
      ...c,
      equipe: c.equipe.map((m, i) => (i === index ? { ...m, [field]: value } : m)),
    }))
  }

  const updateFooter = (field: keyof Omit<FooterContent, "productLinks" | "empresaLinks" | "legalLinks">, value: string) => {
    setContent((c) => ({
      ...c,
      footer: { ...c.footer, [field]: value },
    }))
  }

  const updateFooterLink = (
    group: "productLinks" | "empresaLinks" | "legalLinks",
    index: number,
    field: keyof FooterLink,
    value: string | boolean
  ) => {
    setContent((c) => ({
      ...c,
      footer: {
        ...c.footer,
        [group]: c.footer[group].map((link, i) =>
          i === index ? { ...link, [field]: value } : link
        ),
      },
    }))
  }

  const handleSaveDraft = () => {
    saveContent(content)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
    alert("Conteúdo salvo como rascunho!")
  }

  const handleSubmitForReview = async () => {
    setIsSubmitting(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    saveContent(content)
    setIsSubmitting(false)
    setSubmitted(true)
    setTimeout(() => setSubmitted(false), 3000)
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-mn-text">Site de Marketing</h1>
          <p className="text-mn-muted">
            Edite todos os textos e seções do site público (landing page)
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" onClick={handleSaveDraft}>
            <Save className="w-4 h-4 mr-2" />
            Salvar Rascunho
          </Button>
          <Button
            className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface min-w-[180px]"
            onClick={handleSubmitForReview}
            disabled={isSubmitting || submitted}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Enviando...
              </>
            ) : submitted ? (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Enviado!
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Enviar para Análise
              </>
            )}
          </Button>
        </div>
      </div>

      {saved && (
        <div className="rounded-lg bg-green-50 border border-green-200 text-green-800 px-4 py-3 text-sm">
          Conteúdo salvo. As alterações aparecem no site público ao recarregar.
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar - Categorias de páginas */}
        <aside className="lg:w-56 shrink-0">
          <nav className="flex flex-row lg:flex-col gap-1 p-2 rounded-xl border border-mn-border-light bg-mn-surface">
            {(Object.keys(PAGE_LABELS) as PageCategory[]).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setSelectedPage(page)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-left text-sm font-medium transition-colors ${
                  selectedPage === page
                    ? "bg-mn-green-900 text-mn-surface"
                    : "text-mn-text hover:bg-mn-surface-alt"
                }`}
              >
                {page === "home" && <Globe className="w-4 h-4" />}
                {page === "funcionalidades" && <Layout className="w-4 h-4" />}
                {page === "planos" && <CreditCard className="w-4 h-4" />}
                {page === "sobre" && <Users className="w-4 h-4" />}
                {page === "contato" && <Mail className="w-4 h-4" />}
                {page === "footer" && <PanelBottom className="w-4 h-4" />}
                {PAGE_LABELS[page]}
              </button>
            ))}
          </nav>
        </aside>

        {/* Conteúdo da página selecionada */}
        <div className="flex-1 min-w-0">
          {selectedPage === "home" && (
          <div className="space-y-6">
          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2">
                <Type className="w-5 h-5" />
                Hero (topo da página)
              </CardTitle>
              <div className="flex items-center gap-2 shrink-0">
                <Label htmlFor="section-hero" className="text-sm text-mn-muted">Exibir</Label>
                <Switch
                  id="section-hero"
                  checked={content.sectionsVisible.hero}
                  onCheckedChange={(v) => toggleSection("hero", v)}
                />
              </div>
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
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Botão principal</Label>
                  <Input
                    value={content.hero.ctaPrimary}
                    onChange={(e) => updateHero("ctaPrimary", e.target.value)}
                    className="mt-1"
                    placeholder="Ex: Em breve nas lojas"
                  />
                </div>
                <div>
                  <Label>Botão secundário</Label>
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

          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="flex items-center justify-between gap-4">
                  <CardTitle>Os 4 Pilares</CardTitle>
                  <div className="flex items-center gap-2 shrink-0">
                    <Label htmlFor="section-pillars" className="text-sm text-mn-muted">Exibir</Label>
                    <Switch
                      id="section-pillars"
                      checked={content.sectionsVisible.pillars}
                      onCheckedChange={(v) => toggleSection("pillars", v)}
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Título da seção</Label>
                  <Input
                    value={content.pillarsTitle}
                    onChange={(e) => setContent((c) => ({ ...c, pillarsTitle: e.target.value }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Subtítulo</Label>
                  <Input
                    value={content.pillarsSubtitle}
                    onChange={(e) => setContent((c) => ({ ...c, pillarsSubtitle: e.target.value }))}
                    className="mt-1"
                  />
                </div>
              </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {content.pillars.map((pillar, index) => (
                <div key={index} className="p-4 rounded-lg border border-mn-border-light space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="font-medium text-mn-text">Pilar {index + 1}</h4>
                    <div className="flex items-center gap-2 shrink-0">
                      <Label htmlFor={`pillar-${index}`} className="text-sm text-mn-muted">Exibir</Label>
                      <Switch
                        id={`pillar-${index}`}
                        checked={pillar.enabled ?? true}
                        onCheckedChange={(v) => updatePillar(index, "enabled", v)}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Título</Label>
                    <Input
                      value={pillar.title}
                      onChange={(e) => updatePillar(index, "title", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Descrição</Label>
                    <Textarea
                      value={pillar.description}
                      onChange={(e) => updatePillar(index, "description", e.target.value)}
                      className="mt-1"
                      rows={2}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <CardTitle className="flex items-center gap-2">
                    <ListOrdered className="w-5 h-5" />
                    Como Funciona
                  </CardTitle>
                  <div className="flex items-center gap-2 shrink-0">
                    <Label htmlFor="section-steps" className="text-sm text-mn-muted">Exibir</Label>
                    <Switch id="section-steps" checked={content.sectionsVisible.steps} onCheckedChange={(v) => toggleSection("steps", v)} />
                  </div>
                </div>
                <div>
                  <Label>Título da seção</Label>
                  <Input
                    value={content.stepsTitle}
                    onChange={(e) => setContent((c) => ({ ...c, stepsTitle: e.target.value }))}
                    className="mt-1"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {content.steps.map((step, index) => (
                <div key={index} className="p-4 rounded-lg border border-mn-border-light space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="font-medium text-mn-text">Passo {step.number}</h4>
                    <div className="flex items-center gap-2 shrink-0">
                      <Label htmlFor={`step-${index}`} className="text-sm text-mn-muted">Exibir</Label>
                      <Switch
                        id={`step-${index}`}
                        checked={step.enabled ?? true}
                        onCheckedChange={(v) => updateStep(index, "enabled", v)}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Título</Label>
                    <Input
                      value={step.title}
                      onChange={(e) => updateStep(index, "title", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Descrição</Label>
                    <Input
                      value={step.description}
                      onChange={(e) => updateStep(index, "description", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Conheça o App</CardTitle>
              <div className="flex items-center gap-2 shrink-0">
                <Label htmlFor="section-conhecaApp" className="text-sm text-mn-muted">Exibir</Label>
                <Switch id="section-conhecaApp" checked={content.sectionsVisible.conhecaApp} onCheckedChange={(v) => toggleSection("conhecaApp", v)} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Título</Label>
                <Input
                  value={content.conhecaApp.title}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      conhecaApp: { ...c.conhecaApp, title: e.target.value },
                    }))
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Subtítulo</Label>
                <Input
                  value={content.conhecaApp.subtitle}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      conhecaApp: { ...c.conhecaApp, subtitle: e.target.value },
                    }))
                  }
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5" />
                  Depoimentos
                </CardTitle>
                <div className="flex items-center gap-2 shrink-0">
                  <Label htmlFor="section-testimonials" className="text-sm text-mn-muted">Exibir</Label>
                  <Switch id="section-testimonials" checked={content.sectionsVisible.testimonials} onCheckedChange={(v) => toggleSection("testimonials", v)} />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Título</Label>
                  <Input
                    value={content.testimonialsTitle}
                    onChange={(e) => setContent((c) => ({ ...c, testimonialsTitle: e.target.value }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Subtítulo</Label>
                  <Input
                    value={content.testimonialsSubtitle}
                    onChange={(e) =>
                      setContent((c) => ({ ...c, testimonialsSubtitle: e.target.value }))
                    }
                    className="mt-1"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {content.testimonials.map((t, index) => (
                <div key={index} className="p-4 rounded-lg border border-mn-border-light space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="font-medium text-mn-text">Depoimento {index + 1}</h4>
                    <div className="flex items-center gap-2 shrink-0">
                      <Label htmlFor={`testimonial-${index}`} className="text-sm text-mn-muted">Exibir</Label>
                      <Switch
                        id={`testimonial-${index}`}
                        checked={t.enabled ?? true}
                        onCheckedChange={(v) => updateTestimonial(index, "enabled", v)}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="shrink-0">
                      <Label className="block mb-2">Foto</Label>
                      {t.avatar ? (
                        <div className="relative">
                          <img
                            src={t.avatar}
                            alt={t.name}
                            className="w-20 h-20 rounded-full object-cover border-2 border-mn-border-light"
                          />
                          <button
                            type="button"
                            onClick={() => updateTestimonial(index, "avatar", "")}
                            className="absolute -top-1 -right-1 p-1 bg-red-100 text-red-600 rounded-full hover:bg-red-200"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-20 h-20 border-2 border-dashed border-mn-border-light rounded-full cursor-pointer hover:border-mn-green-900 hover:bg-mn-surface-alt transition-colors">
                          <Upload className="w-5 h-5 text-mn-muted mb-0.5" />
                          <span className="text-xs text-mn-muted">Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file) {
                                const reader = new FileReader()
                                reader.onloadend = () =>
                                  updateTestimonial(index, "avatar", reader.result as string)
                                reader.readAsDataURL(file)
                              }
                            }}
                          />
                        </label>
                      )}
                    </div>
                    <div className="flex-1 grid sm:grid-cols-2 gap-3">
                      <div>
                        <Label>Nome</Label>
                        <Input
                          value={t.name}
                          onChange={(e) => updateTestimonial(index, "name", e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label>Cargo / Especialidade</Label>
                        <Input
                          value={t.role}
                          onChange={(e) => updateTestimonial(index, "role", e.target.value)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <Label>Texto do depoimento</Label>
                    <Textarea
                      value={t.content}
                      onChange={(e) => updateTestimonial(index, "content", e.target.value)}
                      className="mt-1"
                      rows={3}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Parceiros</CardTitle>
              <div className="flex items-center gap-2 shrink-0">
                <Label htmlFor="section-parceiros" className="text-sm text-mn-muted">Exibir</Label>
                <Switch id="section-parceiros" checked={content.sectionsVisible.parceiros} onCheckedChange={(v) => toggleSection("parceiros", v)} />
              </div>
            </CardHeader>
            <CardContent>
              <div>
                <Label>Título da seção</Label>
                <Input
                  value={content.parceiros.title}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      parceiros: { ...c.parceiros, title: e.target.value },
                    }))
                  }
                  className="mt-1"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                CTA Final
              </CardTitle>
              <div className="flex items-center gap-2 shrink-0">
                <Label htmlFor="section-ctaFinal" className="text-sm text-mn-muted">Exibir</Label>
                <Switch id="section-ctaFinal" checked={content.sectionsVisible.ctaFinal} onCheckedChange={(v) => toggleSection("ctaFinal", v)} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Título</Label>
                <Input
                  value={content.ctaFinal.title}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      ctaFinal: { ...c.ctaFinal, title: e.target.value },
                    }))
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Subtítulo</Label>
                <Textarea
                  value={content.ctaFinal.subtitle}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      ctaFinal: { ...c.ctaFinal, subtitle: e.target.value },
                    }))
                  }
                  className="mt-1"
                  rows={2}
                />
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <Label>Botão principal</Label>
                  <Input
                    value={content.ctaFinal.ctaButtonPrimary}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        ctaFinal: { ...c.ctaFinal, ctaButtonPrimary: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Botão secundário</Label>
                  <Input
                    value={content.ctaFinal.ctaButtonSecondary}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        ctaFinal: { ...c.ctaFinal, ctaButtonSecondary: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Link &quot;Entre em contato&quot;</Label>
                  <Input
                    value={content.ctaFinal.ctaLinkText}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        ctaFinal: { ...c.ctaFinal, ctaLinkText: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
          </div>
          )}

          {selectedPage === "footer" && (
          <div className="space-y-6">
          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2">
                <PanelBottom className="w-5 h-5" />
                Footer
              </CardTitle>
              <div className="flex items-center gap-2 shrink-0">
                <Label htmlFor="section-footer" className="text-sm text-mn-muted">Exibir</Label>
                <Switch id="section-footer" checked={content.sectionsVisible.footer} onCheckedChange={(v) => toggleSection("footer", v)} />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Título da marca</Label>
                  <Input
                    value={content.footer.brandTitle}
                    onChange={(e) => updateFooter("brandTitle", e.target.value)}
                    className="mt-1"
                    placeholder="MedNotes"
                  />
                </div>
                <div>
                  <Label>Subtítulo da marca</Label>
                  <Input
                    value={content.footer.brandSubtitle}
                    onChange={(e) => updateFooter("brandSubtitle", e.target.value)}
                    className="mt-1"
                    placeholder="Inteligência clínica baseada em evidências..."
                  />
                </div>
              </div>
              <div>
                <Label>Copyright</Label>
                <Input
                  value={content.footer.copyright}
                  onChange={(e) => updateFooter("copyright", e.target.value)}
                  className="mt-1"
                  placeholder="© 2026 MedNotes. Todos os direitos reservados."
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label className="flex items-center gap-2">
                    <Instagram className="w-4 h-4" /> URL Instagram
                  </Label>
                  <Input
                    value={content.footer.instagramUrl}
                    onChange={(e) => updateFooter("instagramUrl", e.target.value)}
                    className="mt-1"
                    placeholder="https://instagram.com/mednotes"
                  />
                </div>
                <div>
                  <Label className="flex items-center gap-2">
                    <Linkedin className="w-4 h-4" /> URL LinkedIn
                  </Label>
                  <Input
                    value={content.footer.linkedinUrl}
                    onChange={(e) => updateFooter("linkedinUrl", e.target.value)}
                    className="mt-1"
                    placeholder="https://linkedin.com/company/mednotes"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-mn-text">Produto</h4>
                <div>
                  <Label>Título da coluna</Label>
                  <Input
                    value={content.footer.productSectionTitle}
                    onChange={(e) => updateFooter("productSectionTitle", e.target.value)}
                    className="mt-1 mb-2"
                  />
                </div>
                {content.footer.productLinks.map((link, i) => (
                  <div key={i} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center p-2 rounded-lg border border-mn-border-light">
                    <div className="flex gap-2 flex-1">
                      <Input
                        value={link.label}
                        onChange={(e) => updateFooterLink("productLinks", i, "label", e.target.value)}
                        placeholder="Label"
                        className="flex-1"
                      />
                      <Input
                        value={link.href}
                        onChange={(e) => updateFooterLink("productLinks", i, "href", e.target.value)}
                        placeholder="href"
                        className="flex-1"
                      />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Label htmlFor={`footer-product-${i}`} className="text-sm text-mn-muted">Exibir</Label>
                      <Switch
                        id={`footer-product-${i}`}
                        checked={link.enabled ?? true}
                        onCheckedChange={(v) => updateFooterLink("productLinks", i, "enabled", v)}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-mn-text">Empresa</h4>
                <div>
                  <Label>Título da coluna</Label>
                  <Input
                    value={content.footer.empresaSectionTitle}
                    onChange={(e) => updateFooter("empresaSectionTitle", e.target.value)}
                    className="mt-1 mb-2"
                  />
                </div>
                {content.footer.empresaLinks.map((link, i) => (
                  <div key={i} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center p-2 rounded-lg border border-mn-border-light">
                    <div className="flex gap-2 flex-1">
                      <Input
                        value={link.label}
                        onChange={(e) => updateFooterLink("empresaLinks", i, "label", e.target.value)}
                        placeholder="Label"
                        className="flex-1"
                      />
                      <Input
                        value={link.href}
                        onChange={(e) => updateFooterLink("empresaLinks", i, "href", e.target.value)}
                        placeholder="href"
                        className="flex-1"
                      />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Label htmlFor={`footer-empresa-${i}`} className="text-sm text-mn-muted">Exibir</Label>
                      <Switch
                        id={`footer-empresa-${i}`}
                        checked={link.enabled ?? true}
                        onCheckedChange={(v) => updateFooterLink("empresaLinks", i, "enabled", v)}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-4">
                <h4 className="font-medium text-mn-text">Legal</h4>
                <div>
                  <Label>Título da coluna</Label>
                  <Input
                    value={content.footer.legalSectionTitle}
                    onChange={(e) => updateFooter("legalSectionTitle", e.target.value)}
                    className="mt-1 mb-2"
                  />
                </div>
                {content.footer.legalLinks.map((link, i) => (
                  <div key={i} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center p-2 rounded-lg border border-mn-border-light">
                    <div className="flex gap-2 flex-1">
                      <Input
                        value={link.label}
                        onChange={(e) => updateFooterLink("legalLinks", i, "label", e.target.value)}
                        placeholder="Label"
                        className="flex-1"
                      />
                      <Input
                        value={link.href}
                        onChange={(e) => updateFooterLink("legalLinks", i, "href", e.target.value)}
                        placeholder="href"
                        className="flex-1"
                      />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Label htmlFor={`footer-legal-${i}`} className="text-sm text-mn-muted">Exibir</Label>
                      <Switch
                        id={`footer-legal-${i}`}
                        checked={link.enabled ?? true}
                        onCheckedChange={(v) => updateFooterLink("legalLinks", i, "enabled", v)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          </div>
          )}

          {selectedPage === "funcionalidades" && (
          <div className="space-y-6">
          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <CardTitle>Seção Funcionalidades</CardTitle>
                <div className="flex items-center gap-2 shrink-0">
                  <Label htmlFor="section-funcionalidades" className="text-sm text-mn-muted">Exibir</Label>
                  <Switch id="section-funcionalidades" checked={content.sectionsVisible.funcionalidades} onCheckedChange={(v) => toggleSection("funcionalidades", v)} />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Título</Label>
                  <Input
                    value={content.funcionalidadesTitle}
                    onChange={(e) =>
                      setContent((c) => ({ ...c, funcionalidadesTitle: e.target.value }))
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Subtítulo</Label>
                  <Input
                    value={content.funcionalidadesSubtitle}
                    onChange={(e) =>
                      setContent((c) => ({ ...c, funcionalidadesSubtitle: e.target.value }))
                    }
                    className="mt-1"
                  />
                </div>
              </div>
            </CardHeader>
          </Card>

          {content.features.map((feat, index) => (
            <Card
              key={index}
              className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md"
            >
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <CardTitle>Funcionalidade {index + 1}: {feat.title || "(sem título)"}</CardTitle>
                <div className="flex items-center gap-2 shrink-0">
                  <Label htmlFor={`feature-${index}`} className="text-sm text-mn-muted">Exibir</Label>
                  <Switch
                    id={`feature-${index}`}
                    checked={feat.enabled ?? true}
                    onCheckedChange={(v) => updateFeature(index, "enabled", v)}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Título</Label>
                  <Input
                    value={feat.title}
                    onChange={(e) => updateFeature(index, "title", e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Descrição</Label>
                  <Textarea
                    value={feat.description}
                    onChange={(e) => updateFeature(index, "description", e.target.value)}
                    className="mt-1"
                    rows={2}
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>Itens da lista</Label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => addFeatureBullet(index)}
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Adicionar
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {feat.bullets.map((bullet, bi) => (
                      <div key={bi} className="flex gap-2">
                        <Input
                          value={bullet}
                          onChange={(e) => updateFeatureBullet(index, bi, e.target.value)}
                          placeholder="Item da lista"
                          className="flex-1"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeFeatureBullet(index, bi)}
                          className="text-red-600 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          </div>
          )}

          {selectedPage === "planos" && (
          <div className="space-y-6">
          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <CardTitle>Seção Planos</CardTitle>
                <div className="flex items-center gap-2 shrink-0">
                  <Label htmlFor="section-planos" className="text-sm text-mn-muted">Exibir</Label>
                  <Switch id="section-planos" checked={content.sectionsVisible.planos} onCheckedChange={(v) => toggleSection("planos", v)} />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label>Título</Label>
                  <Input
                    value={content.planosTitle}
                    onChange={(e) => setContent((c) => ({ ...c, planosTitle: e.target.value }))}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Subtítulo</Label>
                  <Input
                    value={content.planosSubtitle}
                    onChange={(e) =>
                      setContent((c) => ({ ...c, planosSubtitle: e.target.value }))
                    }
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <Label>Toggle Mensal</Label>
                  <Input
                    value={content.planToggleMonthly}
                    onChange={(e) =>
                      setContent((c) => ({ ...c, planToggleMonthly: e.target.value }))
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Toggle Anual</Label>
                  <Input
                    value={content.planToggleYearly}
                    onChange={(e) =>
                      setContent((c) => ({ ...c, planToggleYearly: e.target.value }))
                    }
                    className="mt-1"
                  />
                </div>
              </div>
            </CardHeader>
          </Card>

          {content.plans.map((plan, index) => (
            <Card
              key={index}
              className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md"
            >
              <CardHeader className="flex flex-row items-center justify-between gap-4">
                <CardTitle>Plano: {plan.name}</CardTitle>
                <div className="flex items-center gap-2 shrink-0">
                  <Label htmlFor={`plan-${index}`} className="text-sm text-mn-muted">Exibir</Label>
                  <Switch
                    id={`plan-${index}`}
                    checked={plan.enabled ?? true}
                    onCheckedChange={(v) => updatePlan(index, "enabled", v)}
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label>Nome</Label>
                    <Input
                      value={plan.name}
                      onChange={(e) => updatePlan(index, "name", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Preço (mensal)</Label>
                    <Input
                      value={plan.priceMonthly}
                      onChange={(e) => updatePlan(index, "priceMonthly", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Texto adicional (ex: /mês)</Label>
                    <Input
                      value={plan.priceYearly}
                      onChange={(e) => updatePlan(index, "priceYearly", e.target.value)}
                      className="mt-1"
                      placeholder="/mês"
                    />
                  </div>
                  <div>
                    <Label>Badge (opcional, ex: Mais Popular)</Label>
                    <Input
                      value={plan.badge ?? ""}
                      onChange={(e) =>
                        updatePlan(index, "badge", e.target.value || undefined)
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Texto do botão</Label>
                    <Input
                      value={plan.ctaText}
                      onChange={(e) => updatePlan(index, "ctaText", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
                <div>
                  <Label>Benefícios</Label>
                  <div className="space-y-2 mt-2">
                    {plan.benefits.map((b, bi) => (
                      <Input
                        key={bi}
                        value={b}
                        onChange={(e) => updatePlanBenefit(index, bi, e.target.value)}
                        placeholder="Benefício"
                        className="mt-1"
                      />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader>
              <CardTitle>Perguntas Frequentes (Planos)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {content.planosFaqs.map((faq, index) => (
                <div key={index} className="p-4 rounded-lg border border-mn-border-light space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="font-medium text-mn-text">FAQ {index + 1}</h4>
                    <div className="flex items-center gap-2 shrink-0">
                      <Label htmlFor={`faq-${index}`} className="text-sm text-mn-muted">Exibir</Label>
                      <Switch
                        id={`faq-${index}`}
                        checked={faq.enabled ?? true}
                        onCheckedChange={(v) => updatePlanFaq(index, "enabled", v)}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Pergunta</Label>
                    <Input
                      value={faq.question}
                      onChange={(e) => updatePlanFaq(index, "question", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Resposta</Label>
                    <Textarea
                      value={faq.answer}
                      onChange={(e) => updatePlanFaq(index, "answer", e.target.value)}
                      className="mt-1"
                      rows={3}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
          </div>
          )}

          {selectedPage === "sobre" && (
          <div className="space-y-6">
          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader>
              <CardTitle>Sobre Nós - Título</CardTitle>
              <Input
                value={content.sobreTitle}
                onChange={(e) => setContent((c) => ({ ...c, sobreTitle: e.target.value }))}
                className="mt-2"
              />
            </CardHeader>
          </Card>

          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <CardTitle>Nossa História</CardTitle>
                  <div className="flex items-center gap-2 shrink-0">
                    <Label htmlFor="section-sobreHistoria" className="text-sm text-mn-muted">Exibir</Label>
                    <Switch id="section-sobreHistoria" checked={content.sectionsVisible.sobreHistoria} onCheckedChange={(v) => toggleSection("sobreHistoria", v)} />
                  </div>
                </div>
              <div>
                <Label>Título</Label>
                <Input
                  value={content.sobreHistoriaTitle}
                  onChange={(e) =>
                    setContent((c) => ({ ...c, sobreHistoriaTitle: e.target.value }))
                  }
                  className="mt-1"
                />
              </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {content.sobreHistoriaParagraphs.map((p, index) => (
                  <div key={index}>
                    <Label>Parágrafo {index + 1}</Label>
                    <Textarea
                      value={p}
                      onChange={(e) => {
                        const next = [...content.sobreHistoriaParagraphs]
                        next[index] = e.target.value
                        setContent((c) => ({ ...c, sobreHistoriaParagraphs: next }))
                      }}
                      className="mt-1"
                      rows={3}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div className="flex-1">
                <CardTitle>Nossos Valores</CardTitle>
                <Input
                value={content.sobreValoresTitle}
                onChange={(e) =>
                  setContent((c) => ({ ...c, sobreValoresTitle: e.target.value }))
                }
                className="mt-2"
              />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Label htmlFor="section-sobreValores" className="text-sm text-mn-muted">Exibir</Label>
                <Switch id="section-sobreValores" checked={content.sectionsVisible.sobreValores} onCheckedChange={(v) => toggleSection("sobreValores", v)} />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {content.valores.map((v, index) => (
                <div key={index} className="p-4 rounded-lg border border-mn-border-light space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="font-medium text-mn-text">Valor {index + 1}</h4>
                    <div className="flex items-center gap-2 shrink-0">
                      <Label htmlFor={`valor-${index}`} className="text-sm text-mn-muted">Exibir</Label>
                      <Switch
                        id={`valor-${index}`}
                        checked={v.enabled ?? true}
                        onCheckedChange={(val) => updateValor(index, "enabled", val)}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Título</Label>
                    <Input
                      value={v.title}
                      onChange={(e) => updateValor(index, "title", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label>Descrição</Label>
                    <Textarea
                      value={v.description}
                      onChange={(e) => updateValor(index, "description", e.target.value)}
                      className="mt-1"
                      rows={3}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex-1">
                <CardTitle>Nossa Equipe</CardTitle>
                <Input
                  value={content.sobreEquipeTitle}
                  onChange={(e) =>
                    setContent((c) => ({ ...c, sobreEquipeTitle: e.target.value }))
                  }
                  className="mt-2"
                />
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Label htmlFor="section-sobreEquipe" className="text-sm text-mn-muted">Exibir</Label>
                <Switch id="section-sobreEquipe" checked={content.sectionsVisible.sobreEquipe} onCheckedChange={(v) => toggleSection("sobreEquipe", v)} />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {content.equipe.map((m, index) => (
                <div key={index} className="p-4 rounded-lg border border-mn-border-light space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <h4 className="font-medium text-mn-text">Membro {index + 1}</h4>
                    <div className="flex items-center gap-2 shrink-0">
                      <Label htmlFor={`member-${index}`} className="text-sm text-mn-muted">Exibir</Label>
                      <Switch
                        id={`member-${index}`}
                        checked={m.enabled ?? true}
                        onCheckedChange={(v) => updateTeamMember(index, "enabled", v)}
                      />
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="shrink-0">
                      <Label className="block mb-2">Foto</Label>
                      {(m.avatar ?? "") ? (
                        <div className="relative">
                          <img
                            src={m.avatar}
                            alt={m.name}
                            className="w-20 h-20 rounded-full object-cover border-2 border-mn-border-light"
                          />
                          <button
                            type="button"
                            onClick={() => updateTeamMember(index, "avatar", "")}
                            className="absolute -top-1 -right-1 p-1 bg-red-100 text-red-600 rounded-full hover:bg-red-200"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center w-20 h-20 border-2 border-dashed border-mn-border-light rounded-full cursor-pointer hover:border-mn-green-900 hover:bg-mn-surface-alt transition-colors">
                          <Upload className="w-5 h-5 text-mn-muted mb-0.5" />
                          <span className="text-xs text-mn-muted">Upload</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0]
                              if (file) {
                                const reader = new FileReader()
                                reader.onloadend = () =>
                                  updateTeamMember(index, "avatar", reader.result as string)
                                reader.readAsDataURL(file)
                              }
                            }}
                          />
                        </label>
                      )}
                    </div>
                    <div className="flex-1 grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label>Iniciais</Label>
                        <Input
                          value={m.initials}
                          onChange={(e) => updateTeamMember(index, "initials", e.target.value)}
                          className="mt-1"
                          placeholder="DLF"
                        />
                      </div>
                      <div>
                        <Label>Nome</Label>
                        <Input
                          value={m.name}
                          onChange={(e) => updateTeamMember(index, "name", e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label>Cargo</Label>
                        <Input
                          value={m.role}
                          onChange={(e) => updateTeamMember(index, "role", e.target.value)}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <Label>Especialidade</Label>
                        <Input
                          value={m.specialty}
                          onChange={(e) => updateTeamMember(index, "specialty", e.target.value)}
                          className="mt-1"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
          </div>
          )}

          {selectedPage === "contato" && (
          <div className="space-y-6">
          <Card className="bg-mn-surface border-mn-border transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Contato</CardTitle>
              <div className="flex items-center gap-2 shrink-0">
                <Label htmlFor="section-contato" className="text-sm text-mn-muted">Exibir</Label>
                <Switch id="section-contato" checked={content.sectionsVisible.contato} onCheckedChange={(v) => toggleSection("contato", v)} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Título da seção</Label>
                <Input
                  value={content.contato.sectionTitle}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      contato: { ...c.contato, sectionTitle: e.target.value },
                    }))
                  }
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Subtítulo</Label>
                <Input
                  value={content.contato.sectionSubtitle}
                  onChange={(e) =>
                    setContent((c) => ({
                      ...c,
                      contato: { ...c.contato, sectionSubtitle: e.target.value },
                    }))
                  }
                  className="mt-1"
                />
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <Label>Email</Label>
                  <Input
                    value={content.contato.email}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        contato: { ...c.contato, email: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Telefone</Label>
                  <Input
                    value={content.contato.telefone}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        contato: { ...c.contato, telefone: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Endereço</Label>
                  <Input
                    value={content.contato.endereco}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        contato: { ...c.contato, endereco: e.target.value },
                      }))
                    }
                    className="mt-1"
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-mn-border-light">
                <Label className="text-mn-muted">Labels do formulário</Label>
                <div className="grid sm:grid-cols-2 gap-4 mt-2">
                  <div>
                    <Label className="text-sm">Nome</Label>
                    <Input
                      value={content.contato.formNameLabel}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          contato: { ...c.contato, formNameLabel: e.target.value },
                        }))
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-sm">Email</Label>
                    <Input
                      value={content.contato.formEmailLabel}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          contato: { ...c.contato, formEmailLabel: e.target.value },
                        }))
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-sm">Assunto</Label>
                    <Input
                      value={content.contato.formSubjectLabel}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          contato: { ...c.contato, formSubjectLabel: e.target.value },
                        }))
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-sm">Mensagem</Label>
                    <Input
                      value={content.contato.formMessageLabel}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          contato: { ...c.contato, formMessageLabel: e.target.value },
                        }))
                      }
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-sm">Botão enviar</Label>
                    <Input
                      value={content.contato.formSubmitLabel}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          contato: { ...c.contato, formSubmitLabel: e.target.value },
                        }))
                      }
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          </div>
          )}
        </div>
      </div>
    </div>
  )
}
