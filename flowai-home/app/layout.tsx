import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'FlowAI Home - Personalizado para vos',
  description: 'Tu home personalizada con recomendaciones de IA',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
