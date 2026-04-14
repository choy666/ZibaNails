'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyPassword, createToken, verifyToken } from '@/lib/auth'
import { getAdminCredentials } from '@/lib/auth'
import { loginSchema } from '@/lib/validations/appointment'

export async function login(formData: FormData) {
  try {
    const raw = Object.fromEntries(formData)
    const validated = loginSchema.parse({
      email: raw.email,
      password: raw.password,
    })

    const { email, passwordHash } = getAdminCredentials()

    if (validated.email !== email) {
      return { error: 'Credenciales inválidas' }
    }

    if (!passwordHash) {
      return { error: 'Error de configuración del sistema' }
    }

    const isValid = await verifyPassword(validated.password, passwordHash)

    if (!isValid) {
      return { error: 'Credenciales inválidas' }
    }

    const token = await createToken(email)

    cookies().set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
      path: '/',
    })

    return { success: true }
  } catch (error) {
    console.error('Login error:', error)
    return { error: 'Error al iniciar sesión' }
  }
}

export async function logout() {
  cookies().delete('auth-token')
  redirect('/admin/login')
}

export async function checkAuth(): Promise<boolean> {
  const token = cookies().get('auth-token')?.value

  if (!token) {
    return false
  }

  const payload = await verifyToken(token)
  return payload !== null
}

export async function requireAuth() {
  const isAuthenticated = await checkAuth()

  if (!isAuthenticated) {
    redirect('/admin/login')
  }
}
