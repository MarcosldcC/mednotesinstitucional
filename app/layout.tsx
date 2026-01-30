import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: 'MedNotes Admin',
  description: 'Painel administrativo MedNotes.',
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

import { AdminShell } from "@/components/admin/admin-shell"

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body className={`font-sans antialiased`}>
        <AdminShell>{children}</AdminShell>
        <Analytics />
      </body>
    </html>
  )
}
