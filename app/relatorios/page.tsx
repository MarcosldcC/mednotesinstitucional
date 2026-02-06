"use client"

import { useState } from "react"
import { FileText, Download, Calendar } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { mockReports } from "@/lib/mocks/institutional"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

export default function ReportsPage() {
  const [generating, setGenerating] = useState(false)

  const handleGenerateReport = async () => {
    setGenerating(true)
    // TODO: Implementar geração de relatório
    setTimeout(() => {
      setGenerating(false)
      alert("Relatório gerado com sucesso!")
    }, 2000)
  }

  const handleExport = (reportId: string, format: "pdf" | "excel") => {
    // TODO: Implementar exportação
    alert(`Exportando relatório ${reportId} em formato ${format}`)
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-mn-text">Relatórios Institucionais</h1>
          <p className="text-mn-muted mt-2">
            Gere e exporte relatórios técnicos e executivos sobre o uso do MedNotes
          </p>
        </div>
        <Button
          className="bg-mn-green-900 hover:bg-mn-green-800 text-mn-surface"
          onClick={handleGenerateReport}
          disabled={generating}
        >
          <FileText className="w-4 h-4 mr-2" />
          {generating ? "Gerando..." : "Gerar Relatório Mensal"}
        </Button>
      </div>

      <Card className="bg-mn-surface border-mn-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Histórico de Relatórios
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="border-mn-border-light">
                <TableHead>Período</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Gerado em</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockReports.map((report) => (
                <TableRow key={report.id} className="border-mn-border-light">
                  <TableCell className="font-medium text-mn-text">{report.period}</TableCell>
                  <TableCell>
                    <Badge variant={report.type === "monthly" ? "default" : "secondary"}>
                      {report.type === "monthly" ? "Mensal" : "Personalizado"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-mn-muted">
                    {format(new Date(report.generatedAt), "PPP", { locale: ptBR })}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleExport(report.id, "pdf")}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        PDF
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleExport(report.id, "excel")}
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Excel
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
