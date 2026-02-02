"use client"

import { useState, useEffect } from "react"
import { Search, MoreVertical, Ban, CheckCircle, Eye, Mail, Send, Loader2, Download } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { mockUsers, mockInstitutions } from "@/lib/mocks"
import { exportToCSV } from "@/lib/export-utils"

type User = (typeof mockUsers)[0]
type Institution = { id: string; name: string }

function loadInstitutions(): Institution[] {
  if (typeof window === "undefined") return mockInstitutions
  try {
    const raw = localStorage.getItem("mednotes-institutions")
    if (!raw) return mockInstitutions
    const parsed = JSON.parse(raw)
    return parsed.map((i: { id: string; name: string }) => ({ id: i.id, name: i.name }))
  } catch {
    return mockInstitutions
  }
}

export default function UsuariosPage() {
  const [institutions, setInstitutions] = useState<Institution[]>(mockInstitutions)
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [planFilter, setPlanFilter] = useState("all")
  const [institutionFilter, setInstitutionFilter] = useState("all")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [users, setUsers] = useState(mockUsers)

  useEffect(() => {
    setInstitutions(loadInstitutions())
  }, [])
  
  // Estado para envio de email
  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [emailTarget, setEmailTarget] = useState<User | null>(null)
  const [emailForm, setEmailForm] = useState({ subject: "", message: "" })
  const [isSendingEmail, setIsSendingEmail] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  const filteredUsers = users.filter((user) => {
    const u = user as User & { institutionId?: string }
    const matchesSearch =
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || user.status === statusFilter
    const matchesPlan = planFilter === "all" || user.plan === planFilter
    const matchesInstitution =
      institutionFilter === "all" || (u.institutionId ?? "") === institutionFilter
    return matchesSearch && matchesStatus && matchesPlan && matchesInstitution
  })

  const updateUserInstitution = (userId: string, institutionId: string | undefined) => {
    const next = institutionId || undefined
    setUsers(
      users.map((u) =>
        u.id === userId ? { ...u, institutionId: next } : u
      )
    )
    if (selectedUser?.id === userId) {
      setSelectedUser({ ...selectedUser, institutionId: next })
    }
  }

  const toggleUserStatus = (userId: string) => {
    setUsers(
      users.map((user) =>
        user.id === userId
          ? { ...user, status: user.status === "active" ? "blocked" : "active" }
          : user
      )
    )
  }

  const openEmailModal = (user: User) => {
    setEmailTarget(user)
    setEmailForm({ subject: "", message: "" })
    setEmailSent(false)
    setEmailModalOpen(true)
  }

  const handleSendEmail = async () => {
    if (!emailTarget || !emailForm.subject || !emailForm.message) return
    
    setIsSendingEmail(true)
    // Simula envio
    await new Promise(resolve => setTimeout(resolve, 1500))
    setIsSendingEmail(false)
    setEmailSent(true)
    
    // Fecha após mostrar feedback
    setTimeout(() => {
      setEmailModalOpen(false)
      setEmailTarget(null)
      setEmailSent(false)
    }, 1500)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Ativo</Badge>
      case "blocked":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Bloqueado</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const getPlanBadge = (plan: string) => {
    switch (plan) {
      case "premium":
        return <Badge className="bg-mn-green-900 text-mn-surface hover:bg-mn-green-800">Premium</Badge>
      case "institucional":
        return <Badge className="bg-blue-600 text-white hover:bg-blue-700">Institucional</Badge>
      default:
        return <Badge variant="outline">Free</Badge>
    }
  }

  const handleExport = () => {
    const data = filteredUsers.map((u) => {
      const uu = u as User & { institutionId?: string }
      const inst = institutions.find((i) => i.id === uu.institutionId)
      return {
        id: u.id,
        nome: u.name,
        email: u.email,
        status: u.status === "active" ? "Ativo" : "Bloqueado",
        plano: u.plan,
        instituicao: inst?.name ?? "-",
        ultimoLogin: u.lastLogin,
      }
    })
    exportToCSV(data, `usuarios-${new Date().toISOString().slice(0, 10)}.csv`)
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-mn-text">Usuários</h1>
          <p className="text-mn-muted">Gerencie os usuários da plataforma</p>
        </div>
        <Button variant="outline" className="border-mn-border shrink-0" onClick={handleExport}>
          <Download className="w-4 h-4 mr-2" />
          Exportar
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mn-muted" />
          <Input
            placeholder="Buscar por nome ou email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-mn-surface border-mn-border"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40 bg-mn-surface border-mn-border">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="active">Ativos</SelectItem>
            <SelectItem value="blocked">Bloqueados</SelectItem>
          </SelectContent>
        </Select>
        <Select value={planFilter} onValueChange={setPlanFilter}>
          <SelectTrigger className="w-full sm:w-40 bg-mn-surface border-mn-border">
            <SelectValue placeholder="Plano" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="free">Free</SelectItem>
            <SelectItem value="premium">Premium</SelectItem>
            <SelectItem value="institucional">Institucional</SelectItem>
          </SelectContent>
        </Select>
        <Select value={institutionFilter} onValueChange={setInstitutionFilter}>
          <SelectTrigger className="w-full sm:w-40 bg-mn-surface border-mn-border">
            <SelectValue placeholder="Instituição" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todas</SelectItem>
            {institutions.map((i) => (
              <SelectItem key={i.id} value={i.id}>
                {i.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-mn-surface border border-mn-border rounded-xl overflow-hidden transition-all duration-200 hover:shadow-md">
        <Table>
          <TableHeader>
            <TableRow className="border-mn-border-light">
              <TableHead>Usuário</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Plano</TableHead>
              <TableHead>Instituição</TableHead>
              <TableHead>Último Login</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user) => (
              <TableRow key={user.id} className="border-mn-border-light transition-colors duration-150 hover:bg-mn-surface-alt/50">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <img
                      src={user.avatar || "/placeholder.svg"}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-medium text-mn-text">{user.name}</p>
                      <p className="text-sm text-mn-muted">{user.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{getStatusBadge(user.status)}</TableCell>
                <TableCell>{getPlanBadge(user.plan)}</TableCell>
                <TableCell className="text-mn-muted">
                  {institutions.find((i) => i.id === (user as User & { institutionId?: string }).institutionId)?.name ?? "-"}
                </TableCell>
                <TableCell className="text-mn-muted">{user.lastLogin}</TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setSelectedUser(user)}>
                        <Eye className="w-4 h-4 mr-2" />
                        Ver Detalhes
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => openEmailModal(user)}>
                        <Mail className="w-4 h-4 mr-2" />
                        Enviar Email
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toggleUserStatus(user.id)}>
                        {user.status === "active" ? (
                          <>
                            <Ban className="w-4 h-4 mr-2" />
                            Bloquear
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Desbloquear
                          </>
                        )}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* User Detail Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent className="bg-mn-surface border-mn-border">
          <DialogHeader>
            <DialogTitle>Detalhes do Usuário</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <img
                  src={selectedUser.avatar || "/placeholder.svg"}
                  alt={selectedUser.name}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div>
                  <h3 className="font-semibold text-mn-text">{selectedUser.name}</h3>
                  <p className="text-sm text-mn-muted">{selectedUser.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-mn-muted">Status</p>
                  <p className="font-medium text-mn-text capitalize">{selectedUser.status}</p>
                </div>
                <div>
                  <p className="text-sm text-mn-muted">Plano</p>
                  <p className="font-medium text-mn-text capitalize">{selectedUser.plan}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-mn-muted mb-1">Instituição</p>
                  <Select
                    value={(selectedUser as User & { institutionId?: string }).institutionId ?? "none"}
                    onValueChange={(v) =>
                      updateUserInstitution(selectedUser.id, v === "none" ? undefined : v)
                    }
                  >
                    <SelectTrigger className="bg-mn-surface-alt border-mn-border-light">
                      <SelectValue placeholder="Nenhuma" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Nenhuma</SelectItem>
                      {institutions.map((i) => (
                        <SelectItem key={i.id} value={i.id}>
                          {i.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <p className="text-sm text-mn-muted">Cadastrado em</p>
                  <p className="font-medium text-mn-text">{selectedUser.createdAt}</p>
                </div>
                <div>
                  <p className="text-sm text-mn-muted">Último Login</p>
                  <p className="font-medium text-mn-text">{selectedUser.lastLogin}</p>
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  variant="outline"
                  className="flex-1 bg-transparent"
                  onClick={() => setSelectedUser(null)}
                >
                  Fechar
                </Button>
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setSelectedUser(null)
                    openEmailModal(selectedUser)
                  }}
                >
                  <Mail className="w-4 h-4 mr-2" />
                  Enviar Email
                </Button>
                <Button
                  className={
                    selectedUser.status === "active"
                      ? "flex-1 bg-red-600 hover:bg-red-700 text-white"
                      : "flex-1 bg-green-600 hover:bg-green-700 text-white"
                  }
                  onClick={() => {
                    toggleUserStatus(selectedUser.id)
                    setSelectedUser(null)
                  }}
                >
                  {selectedUser.status === "active" ? "Bloquear" : "Desbloquear"}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Email Modal */}
      <Dialog open={emailModalOpen} onOpenChange={setEmailModalOpen}>
        <DialogContent className="bg-mn-surface border-mn-border">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Enviar Email
            </DialogTitle>
          </DialogHeader>
          {emailTarget && (
            <div className="space-y-4">
              {/* Destinatário */}
              <div className="flex items-center gap-3 p-3 bg-mn-surface-alt rounded-lg border border-mn-border-light">
                <img
                  src={emailTarget.avatar || "/placeholder.svg"}
                  alt={emailTarget.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <p className="font-medium text-mn-text">{emailTarget.name}</p>
                  <p className="text-sm text-mn-muted">{emailTarget.email}</p>
                </div>
              </div>

              {/* Assunto */}
              <div>
                <label className="block text-sm font-medium text-mn-text mb-1.5">
                  Assunto
                </label>
                <Input
                  value={emailForm.subject}
                  onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                  placeholder="Ex: Informações sobre sua conta"
                  className="bg-mn-surface-alt border-mn-border-light"
                />
              </div>

              {/* Mensagem */}
              <div>
                <label className="block text-sm font-medium text-mn-text mb-1.5">
                  Mensagem
                </label>
                <Textarea
                  value={emailForm.message}
                  onChange={(e) => setEmailForm({ ...emailForm, message: e.target.value })}
                  placeholder="Digite sua mensagem..."
                  className="bg-mn-surface-alt border-mn-border-light min-h-[150px]"
                />
              </div>

              {/* Botões */}
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => setEmailModalOpen(false)}
                  disabled={isSendingEmail}
                >
                  Cancelar
                </Button>
                <Button
                  className="flex-1 bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                  onClick={handleSendEmail}
                  disabled={isSendingEmail || emailSent || !emailForm.subject || !emailForm.message}
                >
                  {isSendingEmail ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Enviando...
                    </>
                  ) : emailSent ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Enviado!
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 mr-2" />
                      Enviar Email
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
