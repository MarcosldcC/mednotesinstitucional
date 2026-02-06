"use client"

import { useState } from "react"
import { Users, Filter, X, Plus, Edit, Trash2, UsersRound } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { mockLinkedStudentGroups, mockGroups, type Group } from "@/lib/mocks/institutional"
import { useInstitutional } from "@/lib/institutional-context"

export default function LinkedStudentsPage() {
  const { linkedStudentGroups } = useInstitutional()
  const [groups, setGroups] = useState<Group[]>(mockGroups)
  const [searchQuery, setSearchQuery] = useState("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Group | null>(null)
  const [toDelete, setToDelete] = useState<Group | null>(null)
  const [form, setForm] = useState({
    name: "",
    description: "",
  })

  const totalStudents = linkedStudentGroups.reduce((sum, g) => sum + g.totalStudents, 0)
  const totalActive = linkedStudentGroups.reduce((sum, g) => sum + g.activeStudents, 0)
  const filteredGroups = groups.filter(
    (g) => !searchQuery || g.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const openModal = (group?: Group) => {
    if (group) {
      setEditing(group)
      setForm({
        name: group.name,
        description: group.description || "",
      })
    } else {
      setEditing(null)
      setForm({ name: "", description: "" })
    }
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!form.name.trim()) return
    if (editing) {
      setGroups((prev) =>
        prev.map((g) =>
          g.id === editing.id
            ? { ...g, name: form.name.trim(), description: form.description.trim() }
            : g
        )
      )
    } else {
      const newGroup: Group = {
        id: Date.now().toString(),
        name: form.name.trim(),
        type: "class",
        description: form.description.trim(),
        createdAt: new Date().toISOString(),
        totalStudents: 0,
        activeStudents: 0,
        averageEngagement: 0,
        averageStudyTime: 0,
      }
      setGroups((prev) => [...prev, newGroup])
    }
    setDialogOpen(false)
  }

  const handleDelete = () => {
    if (!toDelete) return
    setGroups((prev) => prev.filter((g) => g.id !== toDelete.id))
    setToDelete(null)
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-mn-text">Alunos e Turmas</h1>
          <p className="text-mn-muted mt-2">
            Visualize alunos vinculados e gerencie turmas em um único lugar
          </p>
        </div>
        <Button
          className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface shrink-0"
          onClick={() => openModal()}
        >
          <Plus className="w-4 h-4 mr-2" />
          Nova Turma
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="bg-mn-surface border-mn-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-mn-green-900/10">
                <Users className="w-5 h-5 text-mn-green-900" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">{totalStudents}</p>
                <p className="text-sm text-mn-muted">Total de Alunos</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-mn-surface border-mn-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <Users className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">{totalActive}</p>
                <p className="text-sm text-mn-muted">Alunos Ativos</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-mn-surface border-mn-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <UsersRound className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">{groups.length}</p>
                <p className="text-sm text-mn-muted">Turmas</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            Filtros
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <Input
                placeholder="Buscar por nome da turma..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            {searchQuery && (
              <Button variant="outline" onClick={() => setSearchQuery("")}>
                <X className="w-4 h-4 mr-2" />
                Limpar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Turmas — tabela única com alunos e métricas */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle>Turmas</CardTitle>
          <p className="text-sm text-mn-muted mt-1">
            Dados agregados por turma. Gerencie as turmas e visualize totais de alunos e engajamento.
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-mn-border-light">
                <TableHead>Nome</TableHead>
                <TableHead>Alunos</TableHead>
                <TableHead>Engajamento</TableHead>
                <TableHead>Tempo Médio</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredGroups.map((group) => {
                const activePct =
                  group.totalStudents > 0
                    ? (group.activeStudents / group.totalStudents) * 100
                    : 0
                return (
                  <TableRow key={group.id} className="border-mn-border-light">
                    <TableCell className="font-medium text-mn-text">
                      <div>
                        <div>{group.name}</div>
                        {group.description && (
                          <div className="text-xs text-mn-muted mt-1">{group.description}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>{group.totalStudents}</span>
                        {group.totalStudents > 0 && (
                          <span className="text-sm text-mn-muted">
                            ({group.activeStudents} ativos
                            {activePct > 0 && (
                              <Badge
                                variant="secondary"
                                className={
                                  activePct > 70
                                    ? "ml-1 bg-green-100 text-green-800"
                                    : activePct >= 50
                                      ? "ml-1 bg-yellow-100 text-yellow-800"
                                      : "ml-1 bg-red-100 text-red-800"
                                    }
                              >
                                {activePct.toFixed(0)}%
                              </Badge>
                            )}
                            )
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span>{group.averageEngagement.toFixed(1)}%</span>
                        {group.averageEngagement >= 75 && (
                          <Badge className="bg-green-100 text-green-800">Alto</Badge>
                        )}
                        {group.averageEngagement >= 60 && group.averageEngagement < 75 && (
                          <Badge className="bg-yellow-100 text-yellow-800">Médio</Badge>
                        )}
                        {group.averageEngagement < 60 && group.averageEngagement > 0 && (
                          <Badge className="bg-red-100 text-red-800">Baixo</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{group.averageStudyTime.toFixed(1)}h/semana</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openModal(group)}
                          className="h-8 w-8"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setToDelete(group)}
                          className="h-8 w-8 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredGroups.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-mn-muted">
                    Nenhuma turma encontrada
                    {searchQuery ? " com os filtros aplicados." : "."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Nota sobre privacidade */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <p className="text-sm text-blue-900">
            <strong>Privacidade:</strong> Esta página exibe apenas dados agregados por turma.
            Nenhum dado pessoal individual (nomes ou perfis de alunos) é exibido nesta visão institucional.
          </p>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-mn-surface border-mn-border">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar Turma" : "Nova Turma"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nome *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Turma 2024.1"
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <Label>Descrição (opcional)</Label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Descrição da turma..."
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
                rows={3}
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                className="flex-1 bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                onClick={handleSave}
                disabled={!form.name.trim()}
              >
                {editing ? "Salvar" : "Criar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir turma</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir &quot;{toDelete?.name}&quot;? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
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
