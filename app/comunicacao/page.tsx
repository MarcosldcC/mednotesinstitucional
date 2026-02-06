"use client"

import { useState } from "react"
import { Send, Mail } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { mockCommunications } from "@/lib/mocks/institutional"
import { useInstitutional } from "@/lib/institutional-context"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

export default function CommunicationPage() {
  const { groups } = useInstitutional()
  const [communications, setCommunications] = useState(mockCommunications)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({
    title: "",
    message: "",
    targetType: "all" as "all" | "group",
    targetId: "",
  })

  const handleSend = () => {
    if (!form.title.trim() || !form.message.trim()) return
    const newComm = {
      id: Date.now().toString(),
      title: form.title.trim(),
      message: form.message.trim(),
      targetType: form.targetType,
      targetId: form.targetType === "group" ? form.targetId : undefined,
      sentAt: new Date().toISOString(),
      sentVia: "email" as const,
    }
    setCommunications((prev) => [newComm, ...prev])
    setForm({ title: "", message: "", targetType: "all", targetId: "" })
    setDialogOpen(false)
    alert("Mensagem enviada por email para os alunos selecionados.")
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-mn-text">Comunicação Institucional</h1>
          <p className="text-mn-muted mt-2">
            Envie avisos e mensagens por email para alunos vinculados
          </p>
        </div>
        <Button
          className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
          onClick={() => setDialogOpen(true)}
        >
          <Send className="w-4 h-4 mr-2" />
          Nova Mensagem
        </Button>
      </div>

      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle>Histórico de Comunicações</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-mn-border-light">
                <TableHead>Título</TableHead>
                <TableHead>Destinatário</TableHead>
                <TableHead>Método</TableHead>
                <TableHead>Enviado em</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {communications.map((comm) => (
                <TableRow key={comm.id} className="border-mn-border-light">
                  <TableCell className="font-medium text-mn-text">{comm.title}</TableCell>
                  <TableCell>
                    {comm.targetType === "all" ? (
                      <Badge>Todos os alunos</Badge>
                    ) : (
                      <Badge variant="secondary">
                        {groups.find((g) => g.id === comm.targetId)?.name || "-"}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="flex items-center gap-1 w-fit">
                      <Mail className="w-3 h-3" />
                      Email
                    </Badge>
                  </TableCell>
                  <TableCell className="text-mn-muted">
                    {format(new Date(comm.sentAt), "PPP 'às' HH:mm", { locale: ptBR })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-mn-surface border-mn-border max-w-2xl">
          <DialogHeader>
            <DialogTitle>Nova Mensagem por Email</DialogTitle>
            <p className="text-sm text-mn-muted mt-1">
              A mensagem será enviada por email para os alunos selecionados
            </p>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Título *</Label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Ex: Lembrete sobre avaliação"
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <Label>Destinatário *</Label>
              <Select
                value={form.targetType}
                onValueChange={(v) => setForm({ ...form, targetType: v as "all" | "group", targetId: "" })}
              >
                <SelectTrigger className="mt-1 bg-mn-surface-alt border-mn-border-light">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os alunos</SelectItem>
                  <SelectItem value="group">Turma específica</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {form.targetType === "group" && (
              <div>
                <Label>Turma *</Label>
                <Select value={form.targetId} onValueChange={(v) => setForm({ ...form, targetId: v })}>
                  <SelectTrigger className="mt-1 bg-mn-surface-alt border-mn-border-light">
                    <SelectValue placeholder="Selecione uma turma" />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map((group) => (
                      <SelectItem key={group.id} value={group.id}>
                        {group.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label>Mensagem *</Label>
              <Textarea
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Digite sua mensagem..."
                className="mt-1 bg-mn-surface-alt border-mn-border-light"
                rows={6}
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setDialogOpen(false)}>
                Cancelar
              </Button>
              <Button
                className="flex-1 bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                onClick={handleSend}
                disabled={!form.title.trim() || !form.message.trim() || (form.targetType === "group" && !form.targetId)}
              >
                <Send className="w-4 h-4 mr-2" />
                Enviar Mensagem
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
