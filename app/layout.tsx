import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'MedNotes - Visão Institucional',
  description: 'Portal institucional para coordenação acadêmica de faculdades de medicina',
  icons: {
    icon: [
      {
        url: '/images/mednoteslogo.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/images/mednoteslogo.svg',
  },
}

import { InstitutionalShell } from "@/components/institutional/institutional-shell"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`font-sans antialiased`}>
        <InstitutionalShell>{children}</InstitutionalShell>
        <Analytics />
      </body>
    </html>
  )
}
