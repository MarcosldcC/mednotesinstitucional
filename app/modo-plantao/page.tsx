"use client"

import { useState } from "react"
import Link from "next/link"
import { Search, Plus, MoreVertical, Eye, Trash2, Zap, Clock } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent } from "@/components/ui/card"
import { useStudyCategories } from "@/lib/categories"

// Tempo limite fixo: 3 minutos
const TIME_LIMIT = 180

// Mock data para casos do Modo Plantão
const mockPlantaoCases = [
  { 
    id: "1", 
    title: "Dor Torácica Aguda", 
    description: "Paciente com dor precordial em aperto há 30 minutos",
    difficulty: "intermediate",
    category: "Cardiologia",
    screensCount: 5,
    status: "review",
    updatedAt: "2025-01-30" 
  },
  { 
    id: "2", 
    title: "Crise Hipertensiva", 
    description: "PA 220x130 mmHg com cefaleia intensa",
    difficulty: "intermediate",
    category: "Emergência",
    screensCount: 4,
    status: "draft",
    updatedAt: "2025-01-29" 
  },
  { 
    id: "3", 
    title: "Anafilaxia", 
    description: "Reação alérgica grave após picada de inseto",
    difficulty: "advanced",
    category: "Emergência",
    screensCount: 6,
    status: "review",
    updatedAt: "2025-01-28" 
  },
  { 
    id: "4", 
    title: "Hipoglicemia Grave", 
    description: "Paciente diabético inconsciente, glicemia 35 mg/dL",
    difficulty: "beginner",
    category: "Endocrinologia",
    screensCount: 4,
    status: "draft",
    updatedAt: "2025-01-27" 
  },
  { 
    id: "5", 
    title: "Convulsão em Atividade", 
    description: "Paciente em crise convulsiva há 3 minutos",
    difficulty: "advanced",
    category: "Neurologia",
    screensCount: 5,
    status: "review",
    updatedAt: "2025-01-26" 
  },
]

export default function ModoPlantaoPage() {
  const { categories } = useStudyCategories()
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [difficultyFilter, setDifficultyFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")

  const filteredCases = mockPlantaoCases.filter((caso) => {
    const matchesSearch =
      caso.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      caso.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || caso.status === statusFilter
    const matchesDifficulty = difficultyFilter === "all" || caso.difficulty === difficultyFilter
    const matchesCategory = categoryFilter === "all" || caso.category === categoryFilter
    return matchesSearch && matchesStatus && matchesDifficulty && matchesCategory
  })

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Iniciante</Badge>
      case "intermediate":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Intermediário</Badge>
      case "advanced":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Avançado</Badge>
      default:
        return <Badge variant="secondary">{difficulty}</Badge>
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "draft":
        return <Badge variant="outline">Rascunho</Badge>
      case "review":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Em Análise</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-mn-text">Modo Plantão</h1>
          <p className="text-mn-muted">Casos clínicos rápidos para tomada de decisão em até 3 minutos</p>
        </div>
        <Link href="/modo-plantao/novo">
          <Button className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface">
            <Plus className="w-4 h-4 mr-2" />
            Novo Caso
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-mn-green-900/10">
                <Zap className="w-5 h-5 text-mn-green-900" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">{mockPlantaoCases.length}</p>
                <p className="text-sm text-mn-muted">Total de Casos</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-gray-100">
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">
                  {mockPlantaoCases.filter((c) => c.status === "draft").length}
                </p>
                <p className="text-sm text-mn-muted">Rascunhos</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100">
                <Eye className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">
                  {mockPlantaoCases.filter((c) => c.status === "review").length}
                </p>
                <p className="text-sm text-mn-muted">Em Análise</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100">
                <Zap className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">
                  {mockPlantaoCases.filter((c) => c.difficulty === "advanced").length}
                </p>
                <p className="text-sm text-mn-muted">Avançados</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mn-muted" />
          <Input
            placeholder="Buscar caso..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-mn-surface border-mn-border"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-44 bg-mn-surface border-mn-border">
            <SelectValue placeholder="Categoria" />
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
        <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
          <SelectTrigger className="w-full sm:w-44 bg-mn-surface border-mn-border">
            <SelectValue placeholder="Dificuldade" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            <SelectItem value="beginner">Iniciante</SelectItem>
            <SelectItem value="intermediate">Intermediário</SelectItem>
            <SelectItem value="advanced">Avançado</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40 bg-mn-surface border-mn-border">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="draft">Rascunho</SelectItem>
            <SelectItem value="review">Em Análise</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-mn-surface border border-mn-border rounded-xl overflow-hidden transition-all duration-200 hover:shadow-md">
        <Table>
          <TableHeader>
            <TableRow className="border-mn-border-light">
              <TableHead>Caso</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Telas</TableHead>
              <TableHead>Dificuldade</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCases.map((caso) => (
              <TableRow key={caso.id} className="border-mn-border-light transition-colors duration-150 hover:bg-mn-surface-alt/50">
                <TableCell>
                  <div>
                    <p className="font-medium text-mn-text">{caso.title}</p>
                    <p className="text-sm text-mn-muted">{caso.description}</p>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{caso.category}</Badge>
                </TableCell>
                <TableCell>
                  <span className="text-mn-text">{caso.screensCount} telas</span>
                </TableCell>
                <TableCell>{getDifficultyBadge(caso.difficulty)}</TableCell>
                <TableCell>{getStatusBadge(caso.status)}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/modo-plantao/${caso.id}`}>
                          <Eye className="w-4 h-4 mr-2" />
                          Ver / Editar
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-red-600">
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
    </div>
  )
}
