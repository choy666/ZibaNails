'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X, Phone, User } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'

interface MobileMenuProps {
  whatsappNumber: string | null
  instagramHandle: string | null
  isAuthenticated: boolean
  isAdmin: boolean
}

export function MobileMenu({
  whatsappNumber,
  instagramHandle,
  isAuthenticated,
  isAdmin,
}: MobileMenuProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const navLinks = [
    { href: '#servicios', label: 'Servicios' },
    { href: '#precios', label: 'Precios' },
    { href: '#ubicacion', label: 'Ubicación' },
  ]

  const getAuthLink = () => {
    if (!isAuthenticated) {
      return { href: '/admin/login', label: 'Iniciar sesión' }
    }
    if (isAdmin) {
      return { href: '/admin/dashboard', label: 'Panel Admin' }
    }
    return { href: '/turno', label: 'Reservar turno' }
  }

  const authLink = getAuthLink()

  return (
    <>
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

      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100">
          <div className="px-4 py-4 space-y-4">
            {/* Logo en menú móvil */}
            <div className="pb-2 border-b border-gray-100">
              <Logo variant={isAdmin ? 'admin' : 'public'} />
            </div>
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
              {instagramHandle && (
                <a
                  href={`https://instagram.com/${instagramHandle}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 text-dark hover:text-primary"
                >
                  <svg
                    className="w-5 h-5"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772 4.902 4.902 0 011.772-1.153c.636-.247 1.363-.416 2.427-.465 1.067-.047 1.409-.06 3.809-.06h.63zm1.673 5.378a6.125 6.125 0 11-7.255 7.255 6.125 6.125 0 017.255-7.255zm-1.673 2.522a3.601 3.601 0 100 7.202 3.601 3.601 0 000-7.202zm5.53-3.958a1.225 1.225 0 11-1.734 1.734 1.225 1.225 0 011.734-1.734z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>Instagram</span>
                </a>
              )}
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
              <Link
                href={authLink.href}
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center space-x-2 text-dark hover:text-primary"
              >
                <User className="w-5 h-5" />
                <span>{authLink.label}</span>
              </Link>
              {!isAdmin && (
                <Link href="/turno" onClick={() => setIsMenuOpen(false)}>
                  <Button className="w-full">Reservar Turno</Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
