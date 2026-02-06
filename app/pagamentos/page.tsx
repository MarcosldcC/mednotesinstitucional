"use client"

import { useState } from "react"
import {
  CreditCard,
  CheckCircle2,
  Clock,
  XCircle,
  Download,
  Lock,
  ChevronRight,
  ChevronLeft,
  Loader2,
  MapPin,
  QrCode,
  Copy,
  Wallet,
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
import { Switch } from "@/components/ui/switch"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { mockPayments, mockSubscription, mockSavedCards, type Payment, type SavedCard, type PaymentMethod } from "@/lib/mocks/institutional"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

const BRAZIL_STATES = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS",
  "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
]

function formatCardNumber(value: string) {
  const v = value.replace(/\s+/g, "").replace(/[^0-9]/gi, "")
  const matches = v.match(/\d{4,16}/g)
  const match = (matches && matches[0]) || ""
  const parts = match.match(/.{1,4}/g) || []
  return parts.length ? parts.join(" ") : value
}

function formatExpiry(value: string) {
  const v = value.replace(/\D/g, "").slice(0, 4)
  if (v.length >= 2) return `${v.slice(0, 2)}/${v.slice(2)}`
  return v
}

function formatCPFCNPJ(value: string) {
  const v = value.replace(/\D/g, "")
  if (v.length <= 11) {
    return v.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4").replace(/(\d{3})(\d)/, "$1.$2")
  }
  return v.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5")
}

function formatCEP(value: string) {
  const v = value.replace(/\D/g, "").slice(0, 8)
  if (v.length > 5) return `${v.slice(0, 5)}-${v.slice(5)}`
  return v
}

function getCardBrandIcon(brand: string) {
  switch (brand) {
    case "visa":
      return "💳"
    case "mastercard":
      return "💳"
    case "elo":
      return "💳"
    case "amex":
      return "💳"
    default:
      return "💳"
  }
}

export default function PaymentsPage() {
  const [subscription, setSubscription] = useState(mockSubscription)
  const [payments, setPayments] = useState<Payment[]>(mockPayments)
  const [savedCards] = useState<SavedCard[]>(mockSavedCards)
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null)
  const [selectedSavedCard, setSelectedSavedCard] = useState<string>("")
  const [step, setStep] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentSuccess, setPaymentSuccess] = useState<boolean | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pixCode, setPixCode] = useState("")
  const [pixCopied, setPixCopied] = useState(false)

  const [cardData, setCardData] = useState({
    number: "",
    name: "",
    expiry: "",
    cvv: "",
  })
  const [billingData, setBillingData] = useState({
    cpfCnpj: "",
    cep: "",
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
  })
  const [savedCardCvv, setSavedCardCvv] = useState("")

  const handleToggleAutoRenew = () => {
    setSubscription((prev) => ({ ...prev, autoRenew: !prev.autoRenew }))
  }

  const openPaymentFlow = (payment: Payment) => {
    setSelectedPayment(payment)
    setPaymentDialogOpen(true)
    setStep(0)
    setPaymentMethod(null)
    setSelectedSavedCard("")
    setPaymentSuccess(null)
    setCardData({ number: "", name: "", expiry: "", cvv: "" })
    setBillingData({
      cpfCnpj: "",
      cep: "",
      street: "",
      number: "",
      complement: "",
      neighborhood: "",
      city: "",
      state: "",
    })
    setSavedCardCvv("")
    setPixCode("")
    setPixCopied(false)
    setErrors({})
  }

  const handleSelectPaymentMethod = (method: PaymentMethod) => {
    setPaymentMethod(method)
    if (method === "pix") {
      // Gera código PIX mock
      setPixCode("00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266141740005204000053039865405250.005802BR5925FACULDADE DE MEDICINA6009SAO PAULO62070503***6304")
      setStep(1)
    } else if (method === "saved_card") {
      setStep(1)
    } else {
      setStep(1)
    }
  }

  const validateCardStep = () => {
    const e: Record<string, string> = {}
    const rawNumber = cardData.number.replace(/\s/g, "")
    if (rawNumber.length < 13 || rawNumber.length > 19) e.number = "Número do cartão inválido"
    if (!cardData.name.trim()) e.name = "Nome no cartão é obrigatório"
    if (!/^\d{2}\/\d{2}$/.test(cardData.expiry)) e.expiry = "Use MM/AA"
    if (cardData.cvv.length < 3 || cardData.cvv.length > 4) e.cvv = "CVV inválido (3 ou 4 dígitos)"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateBillingStep = () => {
    const e: Record<string, string> = {}
    const cpfCnpj = billingData.cpfCnpj.replace(/\D/g, "")
    if (cpfCnpj.length !== 11 && cpfCnpj.length !== 14) e.cpfCnpj = "CPF ou CNPJ inválido"
    if (billingData.cep.replace(/\D/g, "").length !== 8) e.cep = "CEP inválido"
    if (!billingData.street.trim()) e.street = "Endereço é obrigatório"
    if (!billingData.number.trim()) e.number = "Número é obrigatório"
    if (!billingData.neighborhood.trim()) e.neighborhood = "Bairro é obrigatório"
    if (!billingData.city.trim()) e.city = "Cidade é obrigatória"
    if (!billingData.state) e.state = "Estado é obrigatório"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateSavedCardStep = () => {
    const e: Record<string, string> = {}
    if (!selectedSavedCard) e.card = "Selecione um cartão"
    if (savedCardCvv.length < 3 || savedCardCvv.length > 4) e.cvv = "CVV inválido (3 ou 4 dígitos)"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleNextStep = () => {
    if (paymentMethod === "card") {
      if (step === 1 && !validateCardStep()) return
      if (step === 2 && !validateBillingStep()) return
    } else if (paymentMethod === "saved_card") {
      if (step === 1 && !validateSavedCardStep()) return
    }
    if (step < getMaxStep()) setStep((s) => s + 1)
  }

  const handlePrevStep = () => {
    if (step === 1 && paymentMethod) {
      setStep(0)
      setPaymentMethod(null)
      setSelectedSavedCard("")
    } else if (step > 0) {
      setStep((s) => s - 1)
    }
    setErrors({})
  }

  const getMaxStep = () => {
    if (paymentMethod === "pix") return 1
    if (paymentMethod === "saved_card") return 2
    if (paymentMethod === "card") return 3
    return 0
  }

  const handleConfirmPayment = async () => {
    if (!selectedPayment) return
    setIsProcessing(true)
    setErrors({})
    
    // Simula processamento baseado no método
    const delay = paymentMethod === "pix" ? 1000 : 2500
    await new Promise((r) => setTimeout(r, delay))
    
    setIsProcessing(false)
    setPaymentSuccess(true)
    setPayments((prev) =>
      prev.map((p) =>
        p.id === selectedPayment.id
          ? {
              ...p,
              status: "paid" as const,
              paidAt: new Date().toISOString(),
              invoiceUrl: "/invoices/" + p.period.replace(/\s/g, "-") + ".pdf",
            }
          : p
      )
    )
  }

  const copyPixCode = () => {
    navigator.clipboard.writeText(pixCode)
    setPixCopied(true)
    setTimeout(() => setPixCopied(false), 2000)
  }

  const closeDialog = () => {
    setPaymentDialogOpen(false)
    setSelectedPayment(null)
    setPaymentMethod(null)
    setStep(0)
    setPaymentSuccess(null)
    setSelectedSavedCard("")
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Pago
          </Badge>
        )
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Pendente
          </Badge>
        )
      case "overdue":
        return (
          <Badge className="bg-red-100 text-red-800 flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            Vencido
          </Badge>
        )
      case "cancelled":
        return (
          <Badge className="bg-gray-100 text-gray-800 flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            Cancelado
          </Badge>
        )
      default:
        return null
    }
  }

  const getSubscriptionStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">Ativa</Badge>
      case "expired":
        return <Badge className="bg-red-100 text-red-800">Expirada</Badge>
      case "cancelled":
        return <Badge className="bg-gray-100 text-gray-800">Cancelada</Badge>
      case "pending":
        return <Badge className="bg-yellow-100 text-yellow-800">Pendente</Badge>
      default:
        return null
    }
  }

  const nextPayment = payments.find((p) => p.status === "pending")
  const totalPaid = payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h1 className="text-3xl font-bold text-mn-text">Pagamentos e Assinatura</h1>
        <p className="text-mn-muted mt-2">
          Gerencie sua assinatura institucional e histórico de pagamentos
        </p>
      </div>

      {/* Subscription Status */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Status da Assinatura
            </CardTitle>
            {getSubscriptionStatusBadge(subscription.status)}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-mn-muted mb-1">Plano</p>
              <p className="text-lg font-semibold text-mn-text">{subscription.plan}</p>
            </div>
            <div>
              <p className="text-sm text-mn-muted mb-1">Período</p>
              <p className="text-lg font-semibold text-mn-text">
                {format(new Date(subscription.startDate), "dd/MM/yyyy", { locale: ptBR })} até{" "}
                {format(new Date(subscription.endDate), "dd/MM/yyyy", { locale: ptBR })}
              </p>
            </div>
          </div>
          {subscription.nextBillingDate && (
            <div>
              <p className="text-sm text-mn-muted mb-1">Próxima cobrança</p>
              <p className="text-lg font-semibold text-mn-text">
                {format(new Date(subscription.nextBillingDate), "dd 'de' MMMM 'de' yyyy", {
                  locale: ptBR,
                })}
              </p>
            </div>
          )}
          <div className="flex items-center justify-between pt-4 border-t border-mn-border-light">
            <div>
              <Label htmlFor="auto-renew" className="text-base">
                Renovação Automática
              </Label>
              <p className="text-sm text-mn-muted">
                A assinatura será renovada automaticamente no vencimento
              </p>
            </div>
            <Switch
              id="auto-renew"
              checked={subscription.autoRenew}
              onCheckedChange={handleToggleAutoRenew}
            />
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Card className="bg-mn-surface border-mn-border">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-mn-text">
                  R$ {totalPaid.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </p>
                <p className="text-sm text-mn-muted">Total Pago</p>
              </div>
            </div>
          </CardContent>
        </Card>
        {nextPayment && (
          <Card className="bg-mn-surface border-mn-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-yellow-100">
                  <Clock className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-mn-text">
                    R$ {nextPayment.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-sm text-mn-muted">Próximo Pagamento</p>
                  <p className="text-xs text-mn-muted mt-1">
                    Vencimento: {format(new Date(nextPayment.dueDate), "dd/MM/yyyy", { locale: ptBR })}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Payments Table */}
      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle>Histórico de Pagamentos</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-mn-border-light">
                <TableHead>Período</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Vencimento</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Pago em</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id} className="border-mn-border-light">
                  <TableCell className="font-medium text-mn-text">{payment.period}</TableCell>
                  <TableCell className="text-mn-text">
                    R$ {payment.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </TableCell>
                  <TableCell className="text-mn-muted">
                    {format(new Date(payment.dueDate), "dd/MM/yyyy", { locale: ptBR })}
                  </TableCell>
                  <TableCell>{getStatusBadge(payment.status)}</TableCell>
                  <TableCell className="text-mn-muted">
                    {payment.paidAt
                      ? format(new Date(payment.paidAt), "dd/MM/yyyy HH:mm", { locale: ptBR })
                      : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      {payment.status === "pending" && (
                        <Button
                          size="sm"
                          className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                          onClick={() => openPaymentFlow(payment)}
                        >
                          <CreditCard className="w-4 h-4 mr-2" />
                          Pagar Agora
                        </Button>
                      )}
                      {payment.invoiceUrl && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(payment.invoiceUrl, "_blank")}
                        >
                          <Download className="w-4 h-4 mr-2" />
                          Fatura
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Payment flow dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={(open) => !open && closeDialog()}>
        <DialogContent className="bg-mn-surface border-mn-border max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {paymentSuccess === null
                ? `Pagamento - ${selectedPayment?.period || ""}`
                : paymentSuccess
                  ? "Pagamento aprovado"
                  : "Pagamento"}
            </DialogTitle>
            {selectedPayment && paymentSuccess === null && !isProcessing && (
              <DialogDescription>
                Valor: R$ {selectedPayment.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </DialogDescription>
            )}
          </DialogHeader>

          {paymentSuccess === true ? (
            <div className="py-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-mn-text">Pagamento realizado com sucesso</h3>
              <p className="text-mn-muted">
                O valor de R$ {selectedPayment?.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} foi debitado.
                {paymentMethod === "pix" && " O pagamento PIX foi confirmado."}
                A fatura estará disponível em breve.
              </p>
              <Button onClick={closeDialog} className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface">
                Fechar
              </Button>
            </div>
          ) : isProcessing ? (
            <div className="py-12 flex flex-col items-center justify-center gap-4">
              <Loader2 className="w-12 h-12 text-mn-green-900 animate-spin" />
              <p className="text-mn-muted">
                {paymentMethod === "pix" ? "Aguardando confirmação do pagamento PIX..." : "Processando pagamento..."}
              </p>
              <p className="text-sm text-mn-muted">Não feche esta janela.</p>
            </div>
          ) : step === 0 ? (
            // Step 0: Select payment method
            <div className="space-y-4 py-4">
              <Label className="text-base font-medium">Escolha o método de pagamento</Label>
              <RadioGroup value={paymentMethod || ""} onValueChange={(v) => handleSelectPaymentMethod(v as PaymentMethod)}>
                <div className="space-y-3">
                  {/* PIX Option */}
                  <label
                    className={`flex items-center gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      paymentMethod === "pix"
                        ? "border-mn-green-900 bg-mn-green-50"
                        : "border-mn-border-light hover:border-mn-green-800"
                    }`}
                  >
                    <RadioGroupItem value="pix" id="pix" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <QrCode className="w-5 h-5 text-mn-green-900" />
                        <span className="font-medium">PIX</span>
                        <Badge className="bg-green-100 text-green-800 text-xs">Aprovação instantânea</Badge>
                      </div>
                      <p className="text-sm text-mn-muted mt-1">
                        Pague via PIX e tenha aprovação imediata
                      </p>
                    </div>
                  </label>

                  {/* Saved Card Option */}
                  {savedCards.length > 0 && (
                    <label
                      className={`flex items-center gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        paymentMethod === "saved_card"
                          ? "border-mn-green-900 bg-mn-green-50"
                          : "border-mn-border-light hover:border-mn-green-800"
                      }`}
                    >
                      <RadioGroupItem value="saved_card" id="saved_card" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Wallet className="w-5 h-5 text-mn-green-900" />
                          <span className="font-medium">Cartão Salvo</span>
                        </div>
                        <p className="text-sm text-mn-muted mt-1">
                          Use um cartão já cadastrado
                        </p>
                      </div>
                    </label>
                  )}

                  {/* New Card Option */}
                  <label
                    className={`flex items-center gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      paymentMethod === "card"
                        ? "border-mn-green-900 bg-mn-green-50"
                        : "border-mn-border-light hover:border-mn-green-800"
                    }`}
                  >
                    <RadioGroupItem value="card" id="card" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-5 h-5 text-mn-green-900" />
                        <span className="font-medium">Novo Cartão</span>
                      </div>
                      <p className="text-sm text-mn-muted mt-1">
                        Cadastre um novo cartão de crédito ou débito
                      </p>
                    </div>
                  </label>
                </div>
              </RadioGroup>
            </div>
          ) : paymentMethod === "pix" && step === 1 ? (
            // PIX Payment Step
            <div className="space-y-4 py-4">
              <div className="text-center space-y-4">
                <div className="w-64 h-64 mx-auto bg-white border-2 border-mn-border-light rounded-lg flex items-center justify-center">
                  <QrCode className="w-48 h-48 text-mn-text" />
                </div>
                <div>
                  <Label className="text-sm text-mn-muted mb-2 block">Código PIX (Copiar e Colar)</Label>
                  <div className="flex gap-2">
                    <Input
                      value={pixCode}
                      readOnly
                      className="bg-mn-surface-alt border-mn-border-light font-mono text-xs"
                    />
                    <Button
                      variant="outline"
                      onClick={copyPixCode}
                      className="shrink-0"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      {pixCopied ? "Copiado!" : "Copiar"}
                    </Button>
                  </div>
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-left">
                  <p className="text-sm text-blue-900 font-medium mb-1">Instruções:</p>
                  <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                    <li>Abra o app do seu banco</li>
                    <li>Escaneie o QR Code ou cole o código PIX</li>
                    <li>Confirme o pagamento</li>
                    <li>O pagamento será confirmado automaticamente</li>
                  </ol>
                </div>
                <Button
                  className="w-full bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
                  onClick={handleConfirmPayment}
                >
                  Já paguei, confirmar
                </Button>
              </div>
            </div>
          ) : paymentMethod === "saved_card" && step === 1 ? (
            // Saved Card Selection Step
            <div className="space-y-4 py-4">
              <div>
                <Label>Selecione o cartão *</Label>
                <RadioGroup value={selectedSavedCard} onValueChange={setSelectedSavedCard}>
                  <div className="space-y-2 mt-2">
                    {savedCards.map((card) => (
                      <label
                        key={card.id}
                        className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-all ${
                          selectedSavedCard === card.id
                            ? "border-mn-green-900 bg-mn-green-50"
                            : "border-mn-border-light hover:border-mn-green-800"
                        }`}
                      >
                        <RadioGroupItem value={card.id} id={`card-${card.id}`} />
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{getCardBrandIcon(card.brand)}</span>
                            <span className="font-medium">
                              {card.brand.toUpperCase()} •••• {card.last4}
                            </span>
                            {card.isDefault && (
                              <Badge variant="outline" className="text-xs">Padrão</Badge>
                            )}
                          </div>
                          <p className="text-sm text-mn-muted">
                            {card.name} • Válido até {card.expiryMonth}/{card.expiryYear}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </RadioGroup>
                {errors.card && <p className="text-sm text-red-600 mt-1">{errors.card}</p>}
              </div>
              <div>
                <Label htmlFor="saved-card-cvv">CVV *</Label>
                <Input
                  id="saved-card-cvv"
                  type="password"
                  placeholder="123"
                  value={savedCardCvv}
                  onChange={(e) =>
                    setSavedCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  maxLength={4}
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
                <p className="text-xs text-mn-muted mt-1">
                  3 ou 4 dígitos no verso do cartão
                </p>
                {errors.cvv && <p className="text-sm text-red-600 mt-1">{errors.cvv}</p>}
              </div>
            </div>
          ) : paymentMethod === "saved_card" && step === 2 ? (
            // Saved Card Review Step
            <div className="space-y-4 py-4">
              <Card className="bg-mn-surface-alt border-mn-border-light">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Resumo do pagamento</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-mn-muted">Período</span>
                    <span className="font-medium">{selectedPayment?.period}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mn-muted">Valor</span>
                    <span className="font-medium">
                      R$ {selectedPayment?.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-mn-border-light">
                    <span className="font-medium">Cartão</span>
                    <span className="text-mn-muted">
                      {savedCards.find((c) => c.id === selectedSavedCard)?.brand.toUpperCase()} ••••{" "}
                      {savedCards.find((c) => c.id === selectedSavedCard)?.last4}
                    </span>
                  </div>
                </CardContent>
              </Card>
              <p className="text-xs text-mn-muted flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Seus dados são processados de forma segura. Nenhum gateway real está configurado;
                este fluxo é apenas demonstrativo.
              </p>
            </div>
          ) : paymentMethod === "card" && step === 1 ? (
            // Step 1: Card data
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="card-number">Número do cartão *</Label>
                <Input
                  id="card-number"
                  placeholder="0000 0000 0000 0000"
                  value={cardData.number}
                  onChange={(e) =>
                    setCardData((prev) => ({ ...prev, number: formatCardNumber(e.target.value) }))
                  }
                  maxLength={19}
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
                {errors.number && (
                  <p className="text-sm text-red-600 mt-1">{errors.number}</p>
                )}
              </div>
              <div>
                <Label htmlFor="card-name">Nome impresso no cartão *</Label>
                <Input
                  id="card-name"
                  placeholder="NOME COMO NO CARTÃO"
                  value={cardData.name}
                  onChange={(e) =>
                    setCardData((prev) => ({ ...prev, name: e.target.value.toUpperCase() }))
                  }
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
                {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="card-expiry">Validade (MM/AA) *</Label>
                  <Input
                    id="card-expiry"
                    placeholder="MM/AA"
                    value={cardData.expiry}
                    onChange={(e) =>
                      setCardData((prev) => ({ ...prev, expiry: formatExpiry(e.target.value) }))
                    }
                    maxLength={5}
                    className="mt-1 bg-mn-surface-alt border-mn-border-light"
                  />
                  {errors.expiry && (
                    <p className="text-sm text-red-600 mt-1">{errors.expiry}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="card-cvv">CVV *</Label>
                  <Input
                    id="card-cvv"
                    type="password"
                    placeholder="123"
                    value={cardData.cvv}
                    onChange={(e) =>
                      setCardData((prev) => ({
                        ...prev,
                        cvv: e.target.value.replace(/\D/g, "").slice(0, 4),
                      }))
                    }
                    maxLength={4}
                    className="mt-1 bg-mn-surface-alt border-mn-border-light"
                  />
                  <p className="text-xs text-mn-muted mt-1">
                    3 ou 4 dígitos no verso do cartão
                  </p>
                  {errors.cvv && <p className="text-sm text-red-600 mt-1">{errors.cvv}</p>}
                </div>
              </div>
            </div>
          ) : paymentMethod === "card" && step === 2 ? (
            // Step 2: Billing address
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="cpf-cnpj">CPF ou CNPJ do titular *</Label>
                <Input
                  id="cpf-cnpj"
                  placeholder="000.000.000-00 ou 00.000.000/0001-00"
                  value={billingData.cpfCnpj}
                  onChange={(e) =>
                    setBillingData((prev) => ({
                      ...prev,
                      cpfCnpj: formatCPFCNPJ(e.target.value),
                    }))
                  }
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
                {errors.cpfCnpj && (
                  <p className="text-sm text-red-600 mt-1">{errors.cpfCnpj}</p>
                )}
              </div>
              <div>
                <Label htmlFor="cep">CEP *</Label>
                <Input
                  id="cep"
                  placeholder="00000-000"
                  value={billingData.cep}
                  onChange={(e) =>
                    setBillingData((prev) => ({ ...prev, cep: formatCEP(e.target.value) }))
                  }
                  maxLength={9}
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
                {errors.cep && <p className="text-sm text-red-600 mt-1">{errors.cep}</p>}
              </div>
              <div>
                <Label htmlFor="street">Endereço *</Label>
                <Input
                  id="street"
                  placeholder="Rua, Avenida..."
                  value={billingData.street}
                  onChange={(e) =>
                    setBillingData((prev) => ({ ...prev, street: e.target.value }))
                  }
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
                {errors.street && <p className="text-sm text-red-600 mt-1">{errors.street}</p>}
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="number">Número *</Label>
                  <Input
                    id="number"
                    placeholder="123"
                    value={billingData.number}
                    onChange={(e) =>
                      setBillingData((prev) => ({ ...prev, number: e.target.value }))
                    }
                    className="mt-1 bg-mn-surface-alt border-mn-border-light"
                  />
                  {errors.number && (
                    <p className="text-sm text-red-600 mt-1">{errors.number}</p>
                  )}
                </div>
                <div className="col-span-2">
                  <Label htmlFor="complement">Complemento</Label>
                  <Input
                    id="complement"
                    placeholder="Apto, bloco..."
                    value={billingData.complement}
                    onChange={(e) =>
                      setBillingData((prev) => ({ ...prev, complement: e.target.value }))
                    }
                    className="mt-1 bg-mn-surface-alt border-mn-border-light"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="neighborhood">Bairro *</Label>
                <Input
                  id="neighborhood"
                  placeholder="Bairro"
                  value={billingData.neighborhood}
                  onChange={(e) =>
                    setBillingData((prev) => ({ ...prev, neighborhood: e.target.value }))
                  }
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
                {errors.neighborhood && (
                  <p className="text-sm text-red-600 mt-1">{errors.neighborhood}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">Cidade *</Label>
                  <Input
                    id="city"
                    placeholder="Cidade"
                    value={billingData.city}
                    onChange={(e) =>
                      setBillingData((prev) => ({ ...prev, city: e.target.value }))
                    }
                    className="mt-1 bg-mn-surface-alt border-mn-border-light"
                  />
                  {errors.city && <p className="text-sm text-red-600 mt-1">{errors.city}</p>}
                </div>
                <div>
                  <Label>Estado *</Label>
                  <Select
                    value={billingData.state}
                    onValueChange={(v) =>
                      setBillingData((prev) => ({ ...prev, state: v }))
                    }
                  >
                    <SelectTrigger className="mt-1 bg-mn-surface-alt border-mn-border-light">
                      <SelectValue placeholder="UF" />
                    </SelectTrigger>
                    <SelectContent>
                      {BRAZIL_STATES.map((uf) => (
                        <SelectItem key={uf} value={uf}>
                          {uf}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.state && (
                    <p className="text-sm text-red-600 mt-1">{errors.state}</p>
                  )}
                </div>
              </div>
            </div>
          ) : paymentMethod === "card" && step === 3 ? (
            // Step 3: Review
            <div className="space-y-4 py-4">
              <Card className="bg-mn-surface-alt border-mn-border-light">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Resumo do pagamento</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-mn-muted">Período</span>
                    <span className="font-medium">{selectedPayment?.period}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mn-muted">Valor</span>
                    <span className="font-medium">
                      R$ {selectedPayment?.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-mn-border-light">
                    <span className="font-medium">Cartão</span>
                    <span className="text-mn-muted">
                      **** **** **** {cardData.number.replace(/\s/g, "").slice(-4) || "****"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mn-muted">Titular</span>
                    <span>{cardData.name || "-"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-mn-muted">Cobrança</span>
                    <span>
                      {billingData.street}, {billingData.number}
                      {billingData.complement ? ` - ${billingData.complement}` : ""},{" "}
                      {billingData.neighborhood}, {billingData.city}/{billingData.state}{" "}
                      - CEP {billingData.cep}
                    </span>
                  </div>
                </CardContent>
              </Card>
              <p className="text-xs text-mn-muted flex items-center gap-1">
                <Lock className="w-3 h-3" />
                Seus dados são processados de forma segura. Nenhum gateway real está configurado;
                este fluxo é apenas demonstrativo.
              </p>
            </div>
          ) : null}

          {/* Footer buttons */}
          {step > 0 && paymentMethod && (
            <div className="flex justify-between pt-4 border-t border-mn-border-light">
              <Button
                type="button"
                variant="outline"
                onClick={handlePrevStep}
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
              {step < getMaxStep() ? (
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
                  onClick={handleConfirmPayment}
                >
                  <Lock className="w-4 h-4 mr-2" />
                  Confirmar pagamento
                </Button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
