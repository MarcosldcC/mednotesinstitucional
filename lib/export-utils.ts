/**
 * Utilitários para exportação de dados em CSV
 */

export function exportToCSV(data: Record<string, unknown>[], filename: string): void {
  if (data.length === 0) {
    const blob = new Blob(["Sem dados para exportar"], { type: "text/csv;charset=utf-8;" })
    downloadBlob(blob, filename)
    return
  }

  const headers = Object.keys(data[0])
  const csvRows = [
    headers.map((h) => escapeCSV(String(h))).join(","),
    ...data.map((row) =>
      headers.map((h) => escapeCSV(String(row[h] ?? ""))).join(",")
    ),
  ]
  const csv = "\uFEFF" + csvRows.join("\n") // BOM para UTF-8 no Excel
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  downloadBlob(blob, filename)
}

function escapeCSV(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename.endsWith(".csv") ? filename : `${filename}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
