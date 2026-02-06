"use client"

import { Settings, Building2, Bell, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { useAuth } from "@/lib/auth-context"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function SettingsPage() {
  const { user } = useAuth()
  const institutionName = user?.institutionName || "Instituição"

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div>
        <h1 className="text-3xl font-bold text-mn-text">Configurações</h1>
        <p className="text-mn-muted mt-2">
          Gerencie as configurações da instituição e preferências do sistema
        </p>
      </div>

      <Tabs defaultValue="institution" className="space-y-6">
        <TabsList>
          <TabsTrigger value="institution">
            <Building2 className="w-4 h-4 mr-2" />
            Instituição
          </TabsTrigger>
          <TabsTrigger value="alerts">
            <Bell className="w-4 h-4 mr-2" />
            Alertas
          </TabsTrigger>
          <TabsTrigger value="reports">
            <FileText className="w-4 h-4 mr-2" />
            Relatórios
          </TabsTrigger>
        </TabsList>

        <TabsContent value="institution">
          <Card className="bg-mn-surface border-mn-border">
            <CardHeader>
              <CardTitle>Informações da Instituição</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Nome da Instituição</Label>
                <Input
                  value={institutionName}
                  disabled
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
                <p className="text-xs text-mn-muted mt-1">
                  O nome da instituição não pode ser alterado aqui. Entre em contato com o suporte.
                </p>
              </div>
              <div>
                <Label>Email de Contato</Label>
                <Input
                  type="email"
                  placeholder="contato@instituicao.edu.br"
                  className="mt-1 bg-mn-surface-alt border-mn-border-light"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts">
          <Card className="bg-mn-surface border-mn-border">
            <CardHeader>
              <CardTitle>Configurações de Alertas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Alertas de Queda de Engajamento</Label>
                  <p className="text-sm text-mn-muted">
                    Receba alertas quando houver queda significativa no engajamento
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Alertas de Turmas com Baixo Engajamento</Label>
                  <p className="text-sm text-mn-muted">
                    Receba alertas quando turmas ficarem abaixo da média
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Alertas de Mudanças de Padrão</Label>
                  <p className="text-sm text-mn-muted">
                    Receba alertas sobre mudanças significativas nos padrões de uso
                  </p>
                </div>
                <Switch />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports">
          <Card className="bg-mn-surface border-mn-border">
            <CardHeader>
              <CardTitle>Preferências de Relatórios</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Geração Automática Mensal</Label>
                  <p className="text-sm text-mn-muted">
                    Gere relatórios mensais automaticamente
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
              <div>
                <Label>Formato Padrão de Exportação</Label>
                <select className="mt-1 w-full p-2 border border-mn-border-light rounded-md bg-mn-surface-alt">
                  <option>PDF</option>
                  <option>Excel</option>
                </select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end">
        <Button className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface">
          Salvar Alterações
        </Button>
      </div>
    </div>
  )
}
