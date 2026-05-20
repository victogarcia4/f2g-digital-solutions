import type { Metadata } from 'next'
import { LanguageProvider } from '@/shared/lib/i18n'
import './globals.css'

export const metadata: Metadata = {
  title: 'F2G Digital Solutions | Bilingual Contractor Web Design & SEO',
  description: 'High-converting custom websites & local Google Map Pack optimization built specifically for HVAC, Plumbers, Electricians, and Trades in Texas.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased bg-darkBg text-white">
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  )
}

