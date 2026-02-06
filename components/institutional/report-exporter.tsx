"use client"

import { Download, FileText, FileSpreadsheet } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface ReportExporterProps {
  reportId: string
  reportData: any
  reportTitle: string
}

export function ReportExporter({ reportId, reportData, reportTitle }: ReportExporterProps) {
  const handleExportPDF = () => {
    // TODO: Implementar exportação PDF usando biblioteca como jsPDF ou react-pdf
    console.log("Exportando PDF:", reportId)
    alert("Funcionalidade de exportação PDF será implementada em breve")
  }

  const handleExportExcel = () => {
    // TODO: Implementar exportação Excel usando biblioteca como xlsx
    console.log("Exportando Excel:", reportId)
    alert("Funcionalidade de exportação Excel será implementada em breve")
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="bg-mn-surface-alt border-mn-border-light">
          <Download className="w-4 h-4 mr-2" />
          Exportar
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleExportPDF}>
          <FileText className="w-4 h-4 mr-2" />
          Exportar como PDF
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleExportExcel}>
          <FileSpreadsheet className="w-4 h-4 mr-2" />
          Exportar como Excel
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
