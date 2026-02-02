"use client"

import { useState, useEffect } from "react"
import { Plus, MoreVertical, Edit, Trash2, Tag } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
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
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { mockCoupons } from "@/lib/mocks"

const STORAGE_KEY = "mednotes-cupons"

type Coupon = {
  id: string
  code: string
  type: "percent" | "fixed"
  value: number
  validFrom: string
  validUntil: string
  maxUses: number
  usedCount: number
  applicableTo: "planos" | "marketplace" | "both"
  active: boolean
}

function loadCoupons(): Coupon[] {
  if (typeof window === "undefined") return mockCoupons
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return mockCoupons
    return JSON.parse(raw)
  } catch {
    return mockCoupons
  }
}

function saveCoupons(data: Coupon[]) {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function getCouponStatus(c: Coupon): "ativo" | "expirado" | "esgotado" {
  const now = new Date().toISOString().slice(0, 10)
  if (c.usedCount >= c.maxUses) return "esgotado"
  if (c.validUntil < now) return "expirado"
  return "ativo"
}

export default function CuponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>(mockCoupons)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Coupon | null>(null)
  const [toDelete, setToDelete] = useState<Coupon | null>(null)
  const [form, setForm] = useState({
    code: "",
    type: "percent" as "percent" | "fixed",
    value: 0,
    validFrom: "",
    validUntil: "",
    maxUses: 100,
    applicableTo: "planos" as "planos" | "marketplace" | "both",
    active: true,
  })

  useEffect(() => {
    setCoupons(loadCoupons())
  }, [])

  const openModal = (c?: Coupon) => {
    if (c) {
      setEditing(c)
      setForm({
        code: c.code,
        type: c.type,
        value: c.value,
        validFrom: c.validFrom,
        validUntil: c.validUntil,
        maxUses: c.maxUses,
        applicableTo: c.applicableTo,
        active: c.active,
      })
    } else {
      setEditing(null)
      const today = new Date().toISOString().slice(0, 10)
      setForm({
        code: "",
        type: "percent",
        value: 0,
        validFrom: today,
        validUntil: today,
        maxUses: 100,
        applicableTo: "planos",
        active: true,
      })
    }
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (!form.code.trim()) return
    if (editing) {
      const next = coupons.map((c) =>
        c.id === editing.id
          ? {
              ...c,
              ...form,
              value: Number(form.value),
              maxUses: Number(form.maxUses),
              code: form.code.trim().toUpperCase(),
            }
          : c
      )
      setCoupons(next)
      saveCoupons(next)
    } else {
      const newCoupon: Coupon = {
        id: Date.now().toString(),
        ...form,
        value: Number(form.value),
        maxUses: Number(form.maxUses),
        usedCount: 0,
        code: form.code.trim().toUpperCase(),
      }
      const next = [...coupons, newCoupon]
      setCoupons(next)
      saveCoupons(next)
    }
    setDialogOpen(false)
  }

  const handleDelete = () => {
    if (!toDelete) return
    const next = coupons.filter((c) => c.id !== toDelete.id)
    setCoupons(next)
    saveCoupons(next)
    setToDelete(null)
  }

  const statusLabel = (c: Coupon) => {
    const s = getCouponStatus(c)
    if (s === "ativo") return { label: "Ativo", className: "bg-green-100 text-green-800" }
    if (s === "expirado") return { label: "Expirado", className: "bg-gray-100 text-gray-800" }
    return { label: "Esgotado", className: "bg-yellow-100 text-yellow-800" }
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-mn-text">Cupons e Promoções</h1>
          <p className="text-mn-muted">Gerencie códigos promocionais para planos e marketplace</p>
        </div>
        <Button
          className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface shrink-0"
          onClick={() => openModal()}
        >
          <Plus className="w-4 h-4 mr-2" />
          Novo Cupom
        </Button>
      </div>

      <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-mn-border-light">
                <TableHead>Código</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Validade</TableHead>
                <TableHead>Uso</TableHead>
                <TableHead>Aplicável a</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-12" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {coupons.map((c) => {
                const st = statusLabel(c)
                return (
                  <TableRow key={c.id} className="border-mn-border-light transition-colors duration-150 hover:bg-mn-surface-alt/50">
                    <TableCell className="font-mono font-medium text-mn-text">{c.code}</TableCell>
                    <TableCell>{c.type === "percent" ? "Percentual" : "Valor fixo"}</TableCell>
                    <TableCell>
                      {c.type === "percent" ? `${c.value}%` : `R$ ${c.value.toFixed(2)}`}
                    </TableCell>
                    <TableCell className="text-mn-muted text-sm">
                      {c.validFrom} a {c.validUntil}
                    </TableCell>
                    <TableCell>
                      {c.usedCount} / {c.maxUses}
                    </TableCell>
                    <TableCell>
                      {c.applicableTo === "planos"
                        ? "Planos"
                        : c.applicableTo === "marketplace"
                          ? "Marketplace"
                          : "Ambos"}
                    </TableCell>
                    <TableCell>
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${st.className}`}>
                        {st.label}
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
                          <DropdownMenuItem onClick={() => openModal(c)}>
                            <Edit className="w-4 h-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => setToDelete(c)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Excluir
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-mn-surface border-mn-border">
          <DialogHeader>
            <DialogTitle>{editing ? "Editar Cupom" : "Novo Cupom"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Código *</Label>
              <Input
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="Ex: PROMO20"
                className="mt-1 bg-mn-surface-alt border-mn-border-light font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Tipo</Label>
                <Select
                  value={form.type}
                  onValueChange={(v: "percent" | "fixed") => setForm({ ...form, type: v })}
                >
                  <SelectTrigger className="mt-1 bg-mn-surface-alt border-mn-border-light">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percent">Percentual</SelectItem>
                    <SelectItem value="fixed">Valor fixo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Valor {form.type === "percent" ? "(%)" : "(R$)"}</Label>
                <Input
                  type="number"
                  min={0}
                  step={form.type === "percent" ? 1 : 0.01}
                  value={form.value || ""}
                  onChange={(e) =>
                    setForm({ ...form, value: parseFloat(e.target.value) || 0 })
                  }
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Válido de</Label>
                <Input
                  type="date"
                  value={form.validFrom}
                  onChange={(e) => setForm({ ...form, validFrom: e.target.value })}
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
              </div>
              <div>
                <Label>Válido até</Label>
                <Input
                  type="date"
                  value={form.validUntil}
                  onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Uso máximo</Label>
                <Input
                  type="number"
                  min={1}
                  value={form.maxUses || ""}
                  onChange={(e) =>
                    setForm({ ...form, maxUses: parseInt(e.target.value, 10) || 1 })
                  }
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
              </div>
              <div>
                <Label>Aplicável a</Label>
                <Select
                  value={form.applicableTo}
                  onValueChange={(v: "planos" | "marketplace" | "both") =>
                    setForm({ ...form, applicableTo: v })
                  }
                >
                  <SelectTrigger className="mt-1 bg-mn-surface-alt border-mn-border-light">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planos">Planos</SelectItem>
                    <SelectItem value="marketplace">Marketplace</SelectItem>
                    <SelectItem value="both">Ambos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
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
                disabled={!form.code.trim()}
              >
                {editing ? "Salvar" : "Criar"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir cupom</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o cupom &quot;{toDelete?.code}&quot;?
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
