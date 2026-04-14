'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X, Phone, Instagram } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { getWhatsAppNumber, getInstagramHandle } from '@/lib/whatsapp'

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const whatsappNumber = getWhatsAppNumber()
  const instagramHandle = getInstagramHandle()

  const navLinks = [
    { href: '#servicios', label: 'Servicios' },
    { href: '#precios', label: 'Precios' },
    { href: '#ubicacion', label: 'Ubicación' },
  ]

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-primary/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="font-display text-2xl text-gradient font-semibold">
              Ziba Nails
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-dark hover:text-primary transition-colors duration-200"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center space-x-4">
            {instagramHandle && (
              <a
                href={`https://instagram.com/${instagramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-dark hover:text-primary transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
            )}
            <Link href="/turno">
              <Button size="sm">Reservar Turno</Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? (
              <X className="w-6 h-6 text-dark" />
            ) : (
              <Menu className="w-6 h-6 text-dark" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-4 py-4 space-y-4">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block text-dark hover:text-primary transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-gray-100 space-y-3">
              {whatsappNumber && (
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 text-dark hover:text-primary"
                >
                  <Phone className="w-5 h-5" />
                  <span>WhatsApp</span>
                </a>
              )}
              <Link href="/turno" onClick={() => setIsMenuOpen(false)}>
                <Button className="w-full">Reservar Turno</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
