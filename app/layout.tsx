import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Ziba Nails - Estudio de Uñas y Pestañas',
  description: 'Reserva tu turno en Ziba Nails. Especialistas en uñas esculpidas, semipermanente y extensiones de pestañas.',
  keywords: 'uñas, pestañas, nail art, esculpidas, semipermanente, beauty, turnos',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  )
}
