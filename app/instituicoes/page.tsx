"use client"

import { useState, useEffect } from "react"
import { Plus, MoreVertical, Edit, Trash2, Building2, Users, CheckCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent } from "@/components/ui/card"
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
import { mockInstitutions, mockUsers } from "@/lib/mocks"

const STORAGE_KEY = "mednotes-institutions"

type Institution = {
  id: string
  name: string
  cnpj: string
  contact: string
  plan: "institucional"
  active: boolean
  userCount: number
}

function loadInstitutions(): Institution[] {
  if (typeof window === "undefined") return mockInstitutions
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return mockInstitutions
    return JSON.parse(raw)
  } catch {
    return mockInstitutions
  }
}

function saveInstitutions(data: Institution[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function countUsersByInstitution(institutions: Institution[]): Record<string, number> {
  const counts: Record<string, number> = {}
  institutions.forEach((i) => { counts[i.id] = 0 })
  mockUsers.forEach((u) => {
    const instId = (u as { institutionId?: string }).institutionId
    if (instId && instId in counts) counts[instId]++
  })
  return counts
}

export default function InstituicoesPage() {
  const [institutions, setInstitutions] = useState<Institution[]>(mockInstitutions)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Institution | null>(null)
  const [toDelete, setToDelete] = useState<Institution | null>(null)
  const [form, setForm] = useState({
    name: "",
    cnpj: "",
    contact: "",
    active: true,
  })

  useEffect(() => {
    setInstitutions(loadInstitutions())
  }, [])

  const userCounts = countUsersByInstitution(institutions)
  const institutionsWithCounts = institutions.map((i) => ({
    ...i,
    userCount: userCounts[i.id] ?? i.userCount,
  }))

  const totalUsers = Object.values(userCounts).reduce((a, b) => a + b, 0)
  const activeCount = institutions.filter((i) => i.active).length

  const openModal = (inst?: Institution) => {
    if (inst) {
      setEditing(inst)
      setForm({
        name: inst.name,
        cnpj: inst.cnpj ?? "",
        contact: inst.contact ?? "",
        active: inst.active,
      })
    } else {
      setEditing(null)
      setForm({ name: "", cnpj: "", contact: "", active: true })
    }
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!form.name.trim()) return
    if (editing) {
      const next = institutions.map((i) =>
        i.id === editing.id
          ? { ...i, name: form.name.trim(), cnpj: form.cnpj.trim(), contact: form.contact.trim(), active: form.active }
          : i
      )
      setInstitutions(next)
      saveInstitutions(next)
    } else {
      const newInst: Institution = {
        id: Date.now().toString(),
        name: form.name.trim(),
        cnpj: form.cnpj.trim(),
        contact: form.contact.trim(),
        plan: "institucional",
        active: form.active,
        userCount: 0,
      }
      const next = [...institutions, newInst]
      setInstitutions(next)
      saveInstitutions(next)
    }
    setDialogOpen(false)
  }

  const handleDelete = () => {
    if (!toDelete) return
    const next = institutions.filter((i) => i.id !== toDelete.id)
    setInstitutions(next)
    saveInstitutions(next)
    setToDelete(null)
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-mn-text">Instituições</h1>
          <p className="text-mn-muted">Gerencie hospitais, faculdades e clínicas com plano institucional</p>
        </div>
        <Button
          className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface shrink-0"
          onClick={() => openModal()}
        >
          <Plus className="w-4 h-4 mr-2" />
          Nova Instituição
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-mn-green-900/10">
                <Building2 className="w-5 h-5 text-mn-green-900" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">{institutions.length}</p>
                <p className="text-sm text-mn-muted">Total</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">{activeCount}</p>
                <p className="text-sm text-mn-muted">Ativas</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100">
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">{totalUsers}</p>
                <p className="text-sm text-mn-muted">Usuários vinculados</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-mn-border-light">
                <TableHead>Nome</TableHead>
                <TableHead>CNPJ</TableHead>
                <TableHead>Contato</TableHead>
                <TableHead>Usuários</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {institutionsWithCounts.map((inst) => (
                <TableRow key={inst.id} className="border-mn-border-light transition-colors duration-150 hover:bg-mn-surface-alt/50">
                  <TableCell className="font-medium text-mn-text">{inst.name}</TableCell>
                  <TableCell className="text-mn-muted">{inst.cnpj || "-"}</TableCell>
                  <TableCell className="text-mn-muted">{inst.contact || "-"}</TableCell>
                  <TableCell>{inst.userCount}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                        inst.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {inst.active ? "Ativa" : "Inativa"}
                    </span>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openModal(inst)}>
                          <Edit className="w-4 h-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-red-600"
                          onClick={() => setToDelete(inst)}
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
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-mn-surface border-mn-border">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar Instituição" : "Nova Instituição"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nome *</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Ex: Hospital São Lucas"
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <Label>CNPJ (opcional)</Label>
              <Input
                value={form.cnpj}
                onChange={(e) => setForm({ ...form, cnpj: e.target.value })}
                placeholder="00.000.000/0001-00"
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <Label>Contato (opcional)</Label>
              <Input
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                placeholder="Email ou telefone"
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label>Ativo</Label>
              <Switch
                checked={form.active}
                onCheckedChange={(v) => setForm({ ...form, active: v })}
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
            <AlertDialogTitle>Excluir instituição</AlertDialogTitle>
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
