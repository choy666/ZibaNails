import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyToken } from '@/lib/jwt'

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  // Rutas públicas excluidas del middleware
  if (
    pathname === '/admin/login' ||
    pathname.startsWith('/api/auth/') ||
    pathname.startsWith('/_next/') ||
    pathname === '/favicon.ico'
  ) {
    // Si el usuario está autenticado y va a /admin/login, redirigir al dashboard
    if (pathname === '/admin/login') {
      const token = request.cookies.get('auth-token')?.value
      if (token) {
        const payload = await verifyToken(token)
        if (payload?.isAdmin) {
          return NextResponse.redirect(new URL('/admin/dashboard', request.url))
        }
        // Token existe pero no es admin válido - limpiar cookie para evitar loop
        const response = NextResponse.next()
        response.cookies.delete('auth-token')
        return response
      }
    }
    return NextResponse.next()
  }

  // Proteger rutas /admin/* (excepto /admin/login ya excluido arriba)
  if (pathname.startsWith('/admin')) {
    const token = request.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }

    const payload = await verifyToken(token)

    if (!payload) {
      const response = NextResponse.redirect(new URL('/admin/login', request.url))
      response.cookies.delete('auth-token')
      return response
    }

    // Verificar que sea admin para rutas /admin
    if (!payload.isAdmin) {
      const response = NextResponse.redirect(new URL('/admin/login', request.url))
      response.cookies.delete('auth-token')
      return response
    }

    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*'],
}
