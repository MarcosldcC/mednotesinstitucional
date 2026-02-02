"use client"

import { useState } from "react"
import { Search, Plus, MoreVertical, Edit, Trash2, Send, Loader2, CheckCircle2, ShoppingBag, Clock, Eye, CheckCircle, DollarSign, TrendingUp, Package, Users } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { ImageIcon } from "lucide-react"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { mockProducts, mockCategories } from "@/lib/mocks"

type Product = (typeof mockProducts)[0] & { status?: string }

export default function MarketplacePage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [kpiView, setKpiView] = useState<"organizational" | "sales">("organizational")
  // Produtos começam como rascunho ou em análise
  const [products, setProducts] = useState(
    mockProducts.map((p, i) => ({ 
      ...p, 
      active: false, // Nenhum começa ativo
      status: i % 2 === 0 ? "draft" : "review" // Alternando para mock
    }))
  )
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: 0,
    category: mockCategories[0].name,
    status: "draft", // Sempre começa como rascunho
  })

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === "all" || product.category === categoryFilter
    const matchesStatus = statusFilter === "all" || product.status === statusFilter
    return matchesSearch && matchesCategory && matchesStatus
  })

  const openModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product)
      setForm({
        title: product.title,
        description: product.description,
        price: product.price,
        category: product.category,
        status: product.status || "draft",
      })
    } else {
      setEditingProduct(null)
      setForm({
        title: "",
        description: "",
        price: 0,
        category: mockCategories[0].name,
        status: "draft", // Sempre começa como rascunho
      })
    }
    setIsModalOpen(true)
  }

  const handleSave = () => {
    if (editingProduct) {
      setProducts(
        products.map((p) =>
          p.id === editingProduct.id ? { ...p, ...form, active: false } : p
        )
      )
    } else {
      const newProduct: Product = {
        id: Date.now().toString(),
        ...form,
        image: "/placeholder.jpg",
        active: false, // Nunca ativa diretamente
      }
      setProducts([...products, newProduct])
    }
    setIsModalOpen(false)
    alert("Produto salvo como rascunho!")
  }

  const handleSubmitForReview = async () => {
    setIsSubmitting(true)
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    if (editingProduct) {
      setProducts(
        products.map((p) =>
          p.id === editingProduct.id ? { ...p, ...form, status: "review", active: false } : p
        )
      )
    } else {
      const newProduct: Product = {
        id: Date.now().toString(),
        ...form,
        status: "review",
        image: "/placeholder.jpg",
        active: false,
      }
      setProducts([...products, newProduct])
    }
    setIsSubmitting(false)
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setIsModalOpen(false)
    }, 1500)
  }

  const deleteProduct = (id: string) => {
    setProducts(products.filter((p) => p.id !== id))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-mn-text">Marketplace</h1>
          <p className="text-mn-muted">Gerencie os produtos do marketplace</p>
        </div>
        <Button
          className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
          onClick={() => openModal()}
        >
          <Plus className="w-4 h-4 mr-2" />
          Novo Produto
        </Button>
      </div>

      {/* Mini Filtro de KPIs */}
      <div className="flex justify-start">
        <div className="inline-flex items-center gap-0.5 p-0.5 bg-mn-surface-alt rounded-md border border-mn-border-light">
          <button
            onClick={() => setKpiView("organizational")}
            className={`px-2 py-1 text-xs font-medium rounded transition-all ${
              kpiView === "organizational"
                ? "bg-mn-surface text-mn-text shadow-sm"
                : "text-mn-muted hover:text-mn-text"
            }`}
          >
            Organizacional
          </button>
          <button
            onClick={() => setKpiView("sales")}
            className={`px-2 py-1 text-xs font-medium rounded transition-all ${
              kpiView === "sales"
                ? "bg-mn-surface text-mn-text shadow-sm"
                : "text-mn-muted hover:text-mn-text"
            }`}
          >
            Vendas
          </button>
        </div>
      </div>

      {/* KPIs - Organizacionais */}
      {kpiView === "organizational" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-left-4 duration-300">
          <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-mn-green-900/10 transition-transform duration-200 group-hover:scale-110">
                  <ShoppingBag className="w-5 h-5 text-mn-green-900" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-mn-text">{products.length}</p>
                  <p className="text-sm text-mn-muted">Total Produtos</p>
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
                    {products.filter((p) => p.status === "draft").length}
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
                    {products.filter((p) => p.status === "review").length}
                  </p>
                  <p className="text-sm text-mn-muted">Em Análise</p>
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
                  <p className="text-2xl font-bold text-mn-text">
                    {products.filter((p) => p.status === "published").length}
                  </p>
                  <p className="text-sm text-mn-muted">Publicados</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* KPIs - Vendas */}
      {kpiView === "sales" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
          <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-100">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-mn-text">R$ 12.450</p>
                  <p className="text-sm text-mn-muted">Receita Total</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100">
                  <Package className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-mn-text">156</p>
                  <p className="text-sm text-mn-muted">Vendas do Mês</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-100">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-mn-text">R$ 79,80</p>
                  <p className="text-sm text-mn-muted">Ticket Médio</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-mn-surface border-mn-border-light transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-orange-100">
                  <Users className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-mn-text">89</p>
                  <p className="text-sm text-mn-muted">Compradores</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-mn-muted" />
          <Input
            placeholder="Buscar produto..."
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
            {mockCategories.map((cat) => (
              <SelectItem key={cat.id} value={cat.name}>
                {cat.name}
              </SelectItem>
            ))}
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
      <div className="bg-mn-surface border border-mn-border rounded-xl overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-mn-border-light">
              <TableHead>Produto</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Preço</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map((product) => (
              <TableRow key={product.id} className="border-mn-border-light">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-mn-surface-alt rounded-lg flex items-center justify-center">
                      <ImageIcon className="w-6 h-6 text-mn-muted" />
                    </div>
                    <div>
                      <p className="font-medium text-mn-text">{product.title}</p>
                      <p className="text-sm text-mn-muted line-clamp-1">
                        {product.description}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline">{product.category}</Badge>
                </TableCell>
                <TableCell className="text-mn-text font-medium">
                  R$ {product.price.toFixed(2).replace(".", ",")}
                </TableCell>
                <TableCell>
                  <Badge
                    className={
                      product.status === "review"
                        ? "bg-yellow-100 text-yellow-800 hover:bg-yellow-100"
                        : "bg-gray-100 text-gray-800 hover:bg-gray-100"
                    }
                  >
                    {product.status === "review" ? "Em Análise" : "Rascunho"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openModal(product)}>
                        <Edit className="w-4 h-4 mr-2" />
                        Editar
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-red-600"
                        onClick={() => deleteProduct(product.id)}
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

      {/* Product Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="bg-mn-surface border-mn-border">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? "Editar Produto" : "Novo Produto"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-mn-text mb-1.5">
                Título
              </label>
              <Input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Nome do produto"
                className="bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-mn-text mb-1.5">
                Descrição
              </label>
              <Textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Descrição do produto"
                className="bg-mn-surface-alt border-mn-border-light"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-mn-text mb-1.5">
                  Preço (R$)
                </label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) =>
                    setForm({ ...form, price: parseFloat(e.target.value) || 0 })
                  }
                  className="bg-mn-surface-alt border-mn-border-light"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-mn-text mb-1.5">
                  Categoria
                </label>
                <Select
                  value={form.category}
                  onValueChange={(v) => setForm({ ...form, category: v })}
                >
                  <SelectTrigger className="bg-mn-surface-alt border-mn-border-light">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {mockCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.name}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="border-2 border-dashed border-mn-border-light rounded-lg p-6 text-center">
              <ImageIcon className="w-8 h-8 text-mn-muted mx-auto mb-2" />
              <p className="text-sm text-mn-muted">Clique para fazer upload de imagem</p>
            </div>
            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                className="flex-1 bg-transparent"
                onClick={() => setIsModalOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={handleSave}
              >
                Salvar Rascunho
              </Button>
              <Button
                className="flex-1 bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface min-w-[180px]"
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
        </DialogContent>
      </Dialog>
    </div>
  )
}
