"use client"

import { useState, useEffect } from "react"
import { Plus, MoreVertical, Edit, Trash2, Newspaper, Activity, ExternalLink } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { mockSaudeNews, mockSurtos, REGIONS } from "@/lib/mocks"

const NEWS_STORAGE = "mednotes-saude-news"
const SURTOS_STORAGE = "mednotes-saude-surtos"
const NEWS_TABLE_VISIBLE = "mednotes-saude-news-table-visible"
const SURTOS_TABLE_VISIBLE = "mednotes-saude-surtos-table-visible"

type NewsItem = {
  id: string
  title: string
  description: string
  sourceName: string
  sourceLink: string
  region: string
  active: boolean
}

type SurtoItem = {
  id: string
  dangerType: string
  outbreakName: string
  location: string
  growth: string
  region: string
  active: boolean
}

function loadNews(): NewsItem[] {
  if (typeof window === "undefined") return mockSaudeNews
  try {
    const raw = localStorage.getItem(NEWS_STORAGE)
    if (!raw) return mockSaudeNews
    return JSON.parse(raw)
  } catch {
    return mockSaudeNews
  }
}

function saveNews(data: NewsItem[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(NEWS_STORAGE, JSON.stringify(data))
}

function loadSurtos(): SurtoItem[] {
  if (typeof window === "undefined") return mockSurtos
  try {
    const raw = localStorage.getItem(SURTOS_STORAGE)
    if (!raw) return mockSurtos
    return JSON.parse(raw)
  } catch {
    return mockSurtos
  }
}

function saveSurtos(data: SurtoItem[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(SURTOS_STORAGE, JSON.stringify(data))
}

function loadTableVisible(key: string, defaultVal: boolean): boolean {
  if (typeof window === "undefined") return defaultVal
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return defaultVal
    return raw === "true"
  } catch {
    return defaultVal
  }
}

function saveTableVisible(key: string, value: boolean) {
  if (typeof window === "undefined") return
  localStorage.setItem(key, String(value))
}

const DANGER_TYPES = ["Baixo", "Médio", "Alto", "Crítico"]

export default function SaudeTempoRealPage() {
  const [news, setNews] = useState<NewsItem[]>(mockSaudeNews)
  const [surtos, setSurtos] = useState<SurtoItem[]>(mockSurtos)
  const [newsTableVisible, setNewsTableVisible] = useState(true)
  const [surtosTableVisible, setSurtosTableVisible] = useState(true)

  const [newsDialogOpen, setNewsDialogOpen] = useState(false)
  const [newsEditing, setNewsEditing] = useState<NewsItem | null>(null)
  const [newsToDelete, setNewsToDelete] = useState<NewsItem | null>(null)
  const [newsForm, setNewsForm] = useState({
    title: "",
    description: "",
    sourceName: "",
    sourceLink: "",
    region: "Nacional",
  })

  const [surtoDialogOpen, setSurtoDialogOpen] = useState(false)
  const [surtoEditing, setSurtoEditing] = useState<SurtoItem | null>(null)
  const [surtoToDelete, setSurtoToDelete] = useState<SurtoItem | null>(null)
  const [surtoForm, setSurtoForm] = useState({
    dangerType: "Médio",
    outbreakName: "",
    location: "",
    growth: "",
    region: "Nacional",
  })

  const [regionFilter, setRegionFilter] = useState("all")
  const [surtoRegionFilter, setSurtoRegionFilter] = useState("all")

  useEffect(() => {
    setNews(loadNews())
    setSurtos(loadSurtos())
    setNewsTableVisible(loadTableVisible(NEWS_TABLE_VISIBLE, true))
    setSurtosTableVisible(loadTableVisible(SURTOS_TABLE_VISIBLE, true))
  }, [])

  const toggleNewsTable = (v: boolean) => {
    setNewsTableVisible(v)
    saveTableVisible(NEWS_TABLE_VISIBLE, v)
  }

  const toggleSurtosTable = (v: boolean) => {
    setSurtosTableVisible(v)
    saveTableVisible(SURTOS_TABLE_VISIBLE, v)
  }

  const toggleNewsActive = (id: string) => {
    const next = news.map((n) => (n.id === id ? { ...n, active: !n.active } : n))
    setNews(next)
    saveNews(next)
  }

  const toggleSurtoActive = (id: string) => {
    const next = surtos.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
    setSurtos(next)
    saveSurtos(next)
  }

  const filteredNews = regionFilter === "all" ? news : news.filter((n) => n.region === regionFilter)
  const filteredSurtos = surtoRegionFilter === "all" ? surtos : surtos.filter((s) => s.region === surtoRegionFilter)

  // News CRUD
  const openNewsModal = (item?: NewsItem) => {
    if (item) {
      setNewsEditing(item)
      setNewsForm({
        title: item.title,
        description: item.description,
        sourceName: item.sourceName,
        sourceLink: item.sourceLink,
        region: item.region,
      })
    } else {
      setNewsEditing(null)
      setNewsForm({
        title: "",
        description: "",
        sourceName: "",
        sourceLink: "",
        region: "Nacional",
      })
    }
    setNewsDialogOpen(true)
  }

  const handleSaveNews = () => {
    if (!newsForm.title.trim()) return
    if (newsEditing) {
      const next = news.map((n) =>
        n.id === newsEditing.id
          ? { ...n, ...newsForm }
          : n
      )
      setNews(next)
      saveNews(next)
    } else {
      const newItem: NewsItem = {
        id: Date.now().toString(),
        ...newsForm,
        active: true,
      }
      const next = [...news, newItem]
      setNews(next)
      saveNews(next)
    }
    setNewsDialogOpen(false)
  }

  const handleDeleteNews = () => {
    if (!newsToDelete) return
    const next = news.filter((n) => n.id !== newsToDelete.id)
    setNews(next)
    saveNews(next)
    setNewsToDelete(null)
  }

  // Surto CRUD
  const openSurtoModal = (item?: SurtoItem) => {
    if (item) {
      setSurtoEditing(item)
      setSurtoForm({
        dangerType: item.dangerType,
        outbreakName: item.outbreakName,
        location: item.location,
        growth: item.growth,
        region: item.region,
      })
    } else {
      setSurtoEditing(null)
      setSurtoForm({
        dangerType: "Médio",
        outbreakName: "",
        location: "",
        growth: "",
        region: "Nacional",
      })
    }
    setSurtoDialogOpen(true)
  }

  const handleSaveSurto = () => {
    if (!surtoForm.outbreakName.trim()) return
    if (surtoEditing) {
      const next = surtos.map((s) =>
        s.id === surtoEditing.id ? { ...s, ...surtoForm } : s
      )
      setSurtos(next)
      saveSurtos(next)
    } else {
      const newItem: SurtoItem = {
        id: Date.now().toString(),
        ...surtoForm,
        active: true,
      }
      const next = [...surtos, newItem]
      setSurtos(next)
      saveSurtos(next)
    }
    setSurtoDialogOpen(false)
  }

  const handleDeleteSurto = () => {
    if (!surtoToDelete) return
    const next = surtos.filter((s) => s.id !== surtoToDelete.id)
    setSurtos(next)
    saveSurtos(next)
    setSurtoToDelete(null)
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h1 className="text-2xl font-bold text-mn-text">Saúde em Tempo Real</h1>
        <p className="text-mn-muted">Notícias e dados epidemiológicos por região para o app</p>
      </div>

      <Tabs defaultValue="noticias" className="space-y-4">
        <TabsList className="bg-mn-surface border border-mn-border-light p-1">
          <TabsTrigger value="noticias" className="data-[state=active]:bg-mn-green-900 data-[state=active]:text-mn-surface">
            <Newspaper className="w-4 h-4 mr-2" />
            Notícias
          </TabsTrigger>
          <TabsTrigger value="surto" className="data-[state=active]:bg-mn-green-900 data-[state=active]:text-mn-surface">
            <Activity className="w-4 h-4 mr-2" />
            Dados Epidemiológicos (Surto)
          </TabsTrigger>
        </TabsList>

        {/* Notícias */}
        <TabsContent value="noticias" className="space-y-4 mt-4">
          <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Adicionar Notícia</CardTitle>
              <Button
                size="sm"
                className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                onClick={() => openNewsModal()}
              >
                <Plus className="w-4 h-4 mr-2" />
                Nova Notícia
              </Button>
            </CardHeader>
            <CardContent className="text-sm text-mn-muted">
              Título, descrição, nome da fonte e link da fonte. Exibidas por região no app.
            </CardContent>
          </Card>

          <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Tabela de Notícias</CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-sm text-mn-muted">Exibir tabela no app</span>
                <Switch
                  checked={newsTableVisible}
                  onCheckedChange={toggleNewsTable}
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Label className="sr-only">Filtrar por região</Label>
                <Select value={regionFilter} onValueChange={setRegionFilter}>
                  <SelectTrigger className="w-44 bg-mn-surface-alt border-mn-border-light">
                    <SelectValue placeholder="Filtrar por região" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas as regiões</SelectItem>
                    {REGIONS.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            <div className="rounded-md border border-mn-border-light overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-mn-border-light">
                    <TableHead className="w-20">Exibir</TableHead>
                    <TableHead>Título</TableHead>
                    <TableHead>Fonte</TableHead>
                    <TableHead>Região</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredNews.map((n) => (
                    <TableRow key={n.id} className="border-mn-border-light transition-colors duration-150 hover:bg-mn-surface-alt/50">
                      <TableCell>
                        <Switch
                          checked={n.active}
                          onCheckedChange={() => toggleNewsActive(n.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium text-mn-text">{n.title}</p>
                          <p className="text-sm text-mn-muted line-clamp-1">{n.description}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        {n.sourceLink ? (
                          <a
                            href={n.sourceLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-mn-green-900 hover:underline"
                          >
                            {n.sourceName || "—"}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          n.sourceName || "—"
                        )}
                      </TableCell>
                      <TableCell>{n.region}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openNewsModal(n)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() => setNewsToDelete(n)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Dados Epidemiológicos (Surto) */}
        <TabsContent value="surto" className="space-y-4 mt-4">
          <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Adicionar Surto</CardTitle>
              <Button
                size="sm"
                className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                onClick={() => openSurtoModal()}
              >
                <Plus className="w-4 h-4 mr-2" />
                Novo Surto
              </Button>
            </CardHeader>
            <CardContent className="text-sm text-mn-muted">
              Tipo de perigo, nome do surto, local e crescimento. Filtrado por região no app.
            </CardContent>
          </Card>

          <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Tabela de Surtos</CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-sm text-mn-muted">Exibir tabela no app</span>
                <Switch
                  checked={surtosTableVisible}
                  onCheckedChange={toggleSurtosTable}
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Label className="sr-only">Filtrar por região</Label>
                <Select value={surtoRegionFilter} onValueChange={setSurtoRegionFilter}>
                  <SelectTrigger className="w-44 bg-mn-surface-alt border-mn-border-light">
                    <SelectValue placeholder="Filtrar por região" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas as regiões</SelectItem>
                    {REGIONS.map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            <div className="rounded-md border border-mn-border-light overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-mn-border-light">
                    <TableHead className="w-20">Exibir</TableHead>
                    <TableHead>Tipo Perigo</TableHead>
                    <TableHead>Nome do Surto</TableHead>
                    <TableHead>Local</TableHead>
                    <TableHead>Crescimento</TableHead>
                    <TableHead>Região</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSurtos.map((s) => (
                    <TableRow key={s.id} className="border-mn-border-light transition-colors duration-150 hover:bg-mn-surface-alt/50">
                      <TableCell>
                        <Switch
                          checked={s.active}
                          onCheckedChange={() => toggleSurtoActive(s.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex px-2 py-0.5 rounded text-xs font-medium ${
                            s.dangerType === "Crítico"
                              ? "bg-red-100 text-red-800"
                              : s.dangerType === "Alto"
                                ? "bg-orange-100 text-orange-800"
                                : s.dangerType === "Médio"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-green-100 text-green-800"
                          }`}
                        >
                          {s.dangerType}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium text-mn-text">{s.outbreakName}</TableCell>
                      <TableCell className="text-mn-muted">{s.location}</TableCell>
                      <TableCell className="font-medium">{s.growth}</TableCell>
                      <TableCell>{s.region}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openSurtoModal(s)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-red-600"
                              onClick={() => setSurtoToDelete(s)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* News Dialog */}
      <Dialog open={newsDialogOpen} onOpenChange={setNewsDialogOpen}>
        <DialogContent className="bg-mn-surface border-mn-border">
          <DialogHeader>
            <DialogTitle>{newsEditing ? "Editar Notícia" : "Nova Notícia"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Título *</Label>
              <Input
                value={newsForm.title}
                onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
                placeholder="Ex: Surto de dengue atinge recorde"
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <Label>Descrição</Label>
              <Textarea
                value={newsForm.description}
                onChange={(e) => setNewsForm({ ...newsForm, description: e.target.value })}
                placeholder="Resumo ou texto da notícia..."
                rows={4}
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <Label>Nome da Fonte</Label>
              <Input
                value={newsForm.sourceName}
                onChange={(e) => setNewsForm({ ...newsForm, sourceName: e.target.value })}
                placeholder="Ex: Ministério da Saúde"
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <Label>Link da Fonte</Label>
              <Input
                type="url"
                value={newsForm.sourceLink}
                onChange={(e) => setNewsForm({ ...newsForm, sourceLink: e.target.value })}
                placeholder="https://..."
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <Label>Região</Label>
              <Select
                value={newsForm.region}
                onValueChange={(v) => setNewsForm({ ...newsForm, region: v })}
              >
                <SelectTrigger className="mt-1 bg-mn-surface-alt border-mn-border-light">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REGIONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setNewsDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                className="flex-1 bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                onClick={handleSaveNews}
                disabled={!newsForm.title.trim()}
              >
                {newsEditing ? "Salvar" : "Criar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Surto Dialog */}
      <Dialog open={surtoDialogOpen} onOpenChange={setSurtoDialogOpen}>
        <DialogContent className="bg-mn-surface border-mn-border">
          <DialogHeader>
            <DialogTitle>{surtoEditing ? "Editar Surto" : "Novo Surto"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Tipo de Perigo</Label>
              <Select
                value={surtoForm.dangerType}
                onValueChange={(v) => setSurtoForm({ ...surtoForm, dangerType: v })}
              >
                <SelectTrigger className="mt-1 bg-mn-surface-alt border-mn-border-light">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DANGER_TYPES.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Nome do Surto *</Label>
              <Input
                value={surtoForm.outbreakName}
                onChange={(e) => setSurtoForm({ ...surtoForm, outbreakName: e.target.value })}
                placeholder="Ex: Dengue, Gripe, Sarampo"
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <Label>Local do Surto</Label>
              <Input
                value={surtoForm.location}
                onChange={(e) => setSurtoForm({ ...surtoForm, location: e.target.value })}
                placeholder="Ex: São Paulo - SP"
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <Label>Crescimento</Label>
              <Input
                value={surtoForm.growth}
                onChange={(e) => setSurtoForm({ ...surtoForm, growth: e.target.value })}
                placeholder="Ex: +45%, +12%"
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <Label>Região</Label>
              <Select
                value={surtoForm.region}
                onValueChange={(v) => setSurtoForm({ ...surtoForm, region: v })}
              >
                <SelectTrigger className="mt-1 bg-mn-surface-alt border-mn-border-light">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REGIONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setSurtoDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                className="flex-1 bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                onClick={handleSaveSurto}
                disabled={!surtoForm.outbreakName.trim()}
              >
                {surtoEditing ? "Salvar" : "Criar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete dialogs */}
      <AlertDialog open={!!newsToDelete} onOpenChange={(open) => !open && setNewsToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir notícia</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir &quot;{newsToDelete?.title}&quot;?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteNews} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!surtoToDelete} onOpenChange={(open) => !open && setSurtoToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir surto</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir &quot;{surtoToDelete?.outbreakName}&quot;?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteSurto} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
