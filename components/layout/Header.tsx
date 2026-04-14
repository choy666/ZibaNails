import Link from 'next/link'
import { Instagram, User } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { getWhatsAppNumber, getInstagramHandle } from '@/lib/whatsapp'
import { checkAuth, checkIsAdmin } from '@/lib/actions/auth'
import { MobileMenu } from './MobileMenu'

export async function Header() {
  const whatsappNumber = getWhatsAppNumber()
  const instagramHandle = getInstagramHandle()
  const isAuthenticated = await checkAuth()
  const isAdmin = await checkIsAdmin()

  const navLinks = [
    { href: '#servicios', label: 'Servicios' },
    { href: '#precios', label: 'Precios' },
    { href: '#ubicacion', label: 'Ubicación' },
  ]

  const getAuthLink = () => {
    if (!isAuthenticated) {
      return { href: '/admin/login', label: 'Iniciar sesión', icon: User }
    }
    if (isAdmin) {
      return { href: '/admin/dashboard', label: 'Panel Admin', icon: User }
    }
    return { href: '/turno', label: 'Reservar turno', icon: User }
  }

  const authLink = getAuthLink()
  const AuthIcon = authLink.icon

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
            <Link
              href={authLink.href}
              className="text-dark hover:text-primary transition-colors flex items-center space-x-1"
            >
              <AuthIcon className="w-5 h-5" />
              <span className="text-sm font-medium">{authLink.label}</span>
            </Link>
            {!isAdmin && (
              <Link href="/turno">
                <Button size="sm">Reservar Turno</Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu */}
          <MobileMenu
            whatsappNumber={whatsappNumber}
            instagramHandle={instagramHandle}
            isAuthenticated={isAuthenticated}
            isAdmin={isAdmin}
          />
        </div>
      </div>
    </header>
  )
}
