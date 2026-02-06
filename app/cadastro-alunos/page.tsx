"use client"

import { useState } from "react"
import {
  Plus,
  Send,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
  User,
  GraduationCap,
  ChevronRight,
  ChevronLeft,
  Loader2,
  FileText,
} from "lucide-react"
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
  DialogDescription,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { mockStudentRegistrations, type StudentRegistration } from "@/lib/mocks/institutional"
import { useInstitutional } from "@/lib/institutional-context"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

const REGISTRATION_STEPS = [
  { id: 1, title: "Dados pessoais", icon: User },
  { id: 2, title: "Dados acadêmicos", icon: GraduationCap },
  { id: 3, title: "Revisão e confirmação", icon: FileText },
] as const

function formatPhone(value: string) {
  const v = value.replace(/\D/g, "")
  if (v.length <= 10) {
    return v.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3")
  }
  return v.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
}

export default function StudentRegistrationPage() {
  const { groups } = useInstitutional()
  const [registrations, setRegistrations] = useState<StudentRegistration[]>(mockStudentRegistrations)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [registrationSuccess, setRegistrationSuccess] = useState<boolean | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [personalData, setPersonalData] = useState({
    name: "",
    email: "",
    phone: "",
  })

  const [academicData, setAcademicData] = useState({
    registrationNumber: "",
    period: "",
    groupId: "",
    notes: "",
  })

  const openRegistrationFlow = () => {
    setDialogOpen(true)
    setStep(1)
    setRegistrationSuccess(null)
    setPersonalData({ name: "", email: "", phone: "" })
    setAcademicData({ registrationNumber: "", period: "", groupId: "", notes: "" })
    setErrors({})
  }

  const validateStep1 = () => {
    const e: Record<string, string> = {}
    if (!personalData.name.trim()) e.name = "Nome completo é obrigatório"
    if (!personalData.email.trim()) {
      e.email = "Email é obrigatório"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalData.email)) {
      e.email = "Email inválido"
    }
    if (personalData.phone && personalData.phone.replace(/\D/g, "").length < 10) {
      e.phone = "Telefone inválido"
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateStep2 = () => {
    const e: Record<string, string> = {}
    if (!academicData.registrationNumber.trim()) {
      e.registrationNumber = "Número de matrícula é obrigatório"
    }
    if (!academicData.period) {
      e.period = "Período é obrigatório"
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleNextStep = () => {
    if (step === 1 && !validateStep1()) return
    if (step === 2 && !validateStep2()) return
    if (step < 3) setStep((s) => s + 1)
  }

  const handlePrevStep = () => {
    if (step > 1) setStep((s) => s - 1)
    setErrors({})
  }

  const handleSubmitForApproval = async () => {
    setIsSubmitting(true)
    setErrors({})

    // Simula envio para sistema de aprovação externo
    await new Promise((resolve) => setTimeout(resolve, 2000))

    const newRegistration: StudentRegistration = {
      id: Date.now().toString(),
      name: personalData.name.trim(),
      email: personalData.email.trim(),
      cpf: undefined,
      registrationNumber: academicData.registrationNumber.trim() || undefined,
      groupId: academicData.groupId || undefined,
      status: "pending",
      submittedAt: new Date().toISOString(),
    }

    setRegistrations((prev) => [newRegistration, ...prev])
    setIsSubmitting(false)
    setRegistrationSuccess(true)
  }

  const closeDialog = () => {
    setDialogOpen(false)
    setStep(1)
    setRegistrationSuccess(null)
    setPersonalData({ name: "", email: "", phone: "" })
    setAcademicData({ registrationNumber: "", period: "", groupId: "", notes: "" })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Pendente
          </Badge>
        )
      case "approved":
        return (
          <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Aprovado
          </Badge>
        )
      case "rejected":
        return (
          <Badge className="bg-red-100 text-red-800 flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            Rejeitado
          </Badge>
        )
      default:
        return null
    }
  }

  const pendingCount = registrations.filter((r) => r.status === "pending").length
  const approvedCount = registrations.filter((r) => r.status === "approved").length
  const rejectedCount = registrations.filter((r) => r.status === "rejected").length

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-mn-text">Cadastro de Alunos</h1>
          <p className="text-mn-muted mt-2">
            Cadastre alunos e envie para aprovação no sistema MedNotes
          </p>
        </div>
        <Button
          className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
          onClick={openRegistrationFlow}
        >
          <Plus className="w-4 h-4 mr-2" />
          Novo Cadastro
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card className="bg-mn-surface border-mn-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-yellow-100">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">{pendingCount}</p>
                <p className="text-sm text-mn-muted">Pendentes</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-mn-surface border-mn-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">{approvedCount}</p>
                <p className="text-sm text-mn-muted">Aprovados</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-mn-surface border-mn-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-red-100">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">{rejectedCount}</p>
                <p className="text-sm text-mn-muted">Rejeitados</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <ExternalLink className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-sm text-blue-900 font-medium mb-1">
                Processo de Aprovação
              </p>
              <p className="text-sm text-blue-800">
                Os cadastros são enviados automaticamente para o sistema MedNotes para aprovação.
                Os alunos serão notificados por email quando o cadastro for aprovado ou rejeitado.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle>Cadastros Enviados</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-mn-border-light">
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Matrícula</TableHead>
                <TableHead>Turma</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Enviado em</TableHead>
                <TableHead>Aprovado em</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {registrations.map((reg) => (
                <TableRow key={reg.id} className="border-mn-border-light">
                  <TableCell className="font-medium text-mn-text">{reg.name}</TableCell>
                  <TableCell className="text-mn-muted">{reg.email}</TableCell>
                  <TableCell className="text-mn-muted">
                    {reg.registrationNumber || "-"}
                  </TableCell>
                  <TableCell className="text-mn-muted">
                    {reg.groupId
                      ? groups.find((g) => g.id === reg.groupId)?.name || "-"
                      : "-"}
                  </TableCell>
                  <TableCell>{getStatusBadge(reg.status)}</TableCell>
                  <TableCell className="text-mn-muted">
                    {format(new Date(reg.submittedAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                  </TableCell>
                  <TableCell className="text-mn-muted">
                    {reg.approvedAt
                      ? format(new Date(reg.approvedAt), "dd/MM/yyyy HH:mm", { locale: ptBR })
                      : reg.rejectionReason ? (
                          <div className="text-xs text-red-600">{reg.rejectionReason}</div>
                        ) : (
                          "-"
                        )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Registration Flow Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="bg-mn-surface border-mn-border max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {registrationSuccess === null
                ? "Novo Cadastro de Aluno"
                : registrationSuccess
                  ? "Cadastro enviado com sucesso"
                  : "Cadastro de Aluno"}
            </DialogTitle>
            {registrationSuccess === null && (
              <DialogDescription>
                Preencha os dados do aluno para enviar para aprovação no sistema MedNotes
              </DialogDescription>
            )}
          </DialogHeader>

          {registrationSuccess === true ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-mn-text">Cadastro enviado com sucesso</h3>
              <p className="text-mn-muted">
                O cadastro de <strong>{personalData.name}</strong> foi enviado para aprovação no sistema MedNotes.
                O aluno será notificado por email quando o cadastro for aprovado.
              </p>
              <Button onClick={closeDialog} className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface">
                Fechar
              </Button>
            </div>
          ) : isSubmitting ? (
            <div className="py-12 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-mn-green-900 animate-spin" />
              <p className="text-mn-muted">Enviando cadastro para aprovação...</p>
              <p className="text-sm text-mn-muted">Não feche esta janela.</p>
            </div>
          ) : (
            <>
              {/* Stepper */}
              <div className="flex items-center gap-2 border-b border-mn-border-light pb-4">
                {REGISTRATION_STEPS.map((s, i) => (
                  <div key={s.id} className="flex items-center gap-2 flex-1">
                    <div
                      className={`flex items-center gap-2 ${step >= s.id ? "text-mn-green-900 font-medium" : "text-mn-muted"}`}
                    >
                      <span className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-current text-sm">
                        {step > s.id ? <CheckCircle2 className="w-4 h-4" /> : s.id}
                      </span>
                      <span className="hidden sm:inline text-sm">{s.title}</span>
                    </div>
                    {i < REGISTRATION_STEPS.length - 1 && (
                      <ChevronRight className="w-4 h-4 text-mn-muted flex-shrink-0" />
                    )}
                  </div>
                ))}
              </div>

              {/* Step 1: Personal Data */}
              {step === 1 && (
                <div className="space-y-4 py-4">
                  <div>
                    <Label htmlFor="name">Nome Completo *</Label>
                    <Input
                      id="name"
                      placeholder="João Silva"
                      value={personalData.name}
                      onChange={(e) =>
                        setPersonalData((prev) => ({ ...prev, name: e.target.value }))
                      }
                      className="mt-1 bg-mn-surface-alt border-mn-border-light"
                    />
                    {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="joao.silva@faculdade.edu.br"
                      value={personalData.email}
                      onChange={(e) =>
                        setPersonalData((prev) => ({ ...prev, email: e.target.value.toLowerCase() }))
                      }
                      className="mt-1 bg-mn-surface-alt border-mn-border-light"
                    />
                    {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <Label htmlFor="phone">Telefone</Label>
                    <Input
                      id="phone"
                      placeholder="(00) 00000-0000"
                      value={personalData.phone}
                      onChange={(e) =>
                        setPersonalData((prev) => ({
                          ...prev,
                          phone: formatPhone(e.target.value),
                        }))
                      }
                      maxLength={15}
                      className="mt-1 bg-mn-surface-alt border-mn-border-light"
                    />
                    {errors.phone && <p className="text-sm text-red-600 mt-1">{errors.phone}</p>}
                  </div>
                </div>
              )}

              {/* Step 2: Academic Data */}
              {step === 2 && (
                <div className="space-y-4 py-4">
                  <div>
                    <Label htmlFor="registrationNumber">Número de Matrícula *</Label>
                    <Input
                      id="registrationNumber"
                      placeholder="2024001"
                      value={academicData.registrationNumber}
                      onChange={(e) =>
                        setAcademicData((prev) => ({
                          ...prev,
                          registrationNumber: e.target.value,
                        }))
                      }
                      className="mt-1 bg-mn-surface-alt border-mn-border-light"
                    />
                    {errors.registrationNumber && (
                      <p className="text-sm text-red-600 mt-1">{errors.registrationNumber}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="period">Período *</Label>
                    <Select
                      value={academicData.period || "__placeholder__"}
                      onValueChange={(v) =>
                        setAcademicData((prev) => ({
                          ...prev,
                          period: v === "__placeholder__" ? "" : v,
                        }))
                      }
                    >
                      <SelectTrigger className="mt-1 bg-mn-surface-alt border-mn-border-light w-full">
                        <SelectValue placeholder="Selecione o período" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__placeholder__" disabled>
                          Selecione o período
                        </SelectItem>
                        <SelectItem value="2024.1">2024.1 - Primeiro Semestre</SelectItem>
                        <SelectItem value="2024.2">2024.2 - Segundo Semestre</SelectItem>
                        <SelectItem value="2023.1">2023.1 - Primeiro Semestre</SelectItem>
                        <SelectItem value="2023.2">2023.2 - Segundo Semestre</SelectItem>
                        <SelectItem value="2022.1">2022.1 - Primeiro Semestre</SelectItem>
                        <SelectItem value="2022.2">2022.2 - Segundo Semestre</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.period && <p className="text-sm text-red-600 mt-1">{errors.period}</p>}
                  </div>
                  <div>
                    <Label htmlFor="groupId">Turma</Label>
                    <Select
                      value={academicData.groupId || "none"}
                      onValueChange={(v) =>
                        setAcademicData((prev) => ({
                          ...prev,
                          groupId: v === "none" ? "" : v,
                        }))
                      }
                    >
                      <SelectTrigger className="mt-1 bg-mn-surface-alt border-mn-border-light w-full">
                        <SelectValue placeholder="Selecione uma turma (opcional)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Nenhum</SelectItem>
                        {groups.map((group) => (
                          <SelectItem key={group.id} value={group.id}>
                            {group.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="notes">Observações</Label>
                    <Textarea
                      id="notes"
                      placeholder="Informações adicionais sobre o aluno..."
                      value={academicData.notes}
                      onChange={(e) =>
                        setAcademicData((prev) => ({ ...prev, notes: e.target.value }))
                      }
                      rows={4}
                      className="mt-1 bg-mn-surface-alt border-mn-border-light"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Review */}
              {step === 3 && (
                <div className="space-y-4 py-4">
                  <Card className="bg-mn-surface-alt border-mn-border-light">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Dados Pessoais</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-mn-muted">Nome</span>
                        <span className="font-medium">{personalData.name || "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-mn-muted">Email</span>
                        <span>{personalData.email || "-"}</span>
                      </div>
                      {personalData.phone && (
                        <div className="flex justify-between">
                          <span className="text-mn-muted">Telefone</span>
                          <span>{personalData.phone}</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card className="bg-mn-surface-alt border-mn-border-light">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base">Dados Acadêmicos</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-mn-muted">Matrícula</span>
                        <span className="font-medium">{academicData.registrationNumber || "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-mn-muted">Período</span>
                        <span>{academicData.period || "-"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-mn-muted">Turma</span>
                        <span>
                          {academicData.groupId
                            ? groups.find((g) => g.id === academicData.groupId)?.name || "-"
                            : "Nenhum"}
                        </span>
                      </div>
                      {academicData.notes && (
                        <div className="pt-2 border-t border-mn-border-light">
                          <span className="text-mn-muted block mb-1">Observações</span>
                          <span className="text-sm">{academicData.notes}</span>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <p className="text-xs text-mn-muted flex items-start gap-1">
                    <ExternalLink className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    Este cadastro será enviado para aprovação no sistema MedNotes. O aluno será notificado por email
                    quando o cadastro for aprovado ou rejeitado.
                  </p>
                </div>
              )}

              {/* Footer buttons */}
              <div className="flex justify-between pt-4 border-t border-mn-border-light">
                <Button
                  type="button"
                  variant="outline"
                  onClick={step === 1 ? closeDialog : handlePrevStep}
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  {step === 1 ? "Cancelar" : "Voltar"}
                </Button>
                {step < 3 ? (
                  <Button
                    type="button"
                    className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                    onClick={handleNextStep}
                  >
                    Próximo
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                    onClick={handleSubmitForApproval}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Enviar para Aprovação
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
