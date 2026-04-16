'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { verifyPassword, hashPassword, createToken, verifyToken } from '@/lib/auth'
import { loginSchema, registerSchema } from '@/lib/validations/user'
import { db } from '@/db'
import { users } from '@/db/schema'
import { eq } from 'drizzle-orm'

// Admin fijo - no requiere DB
const FIXED_ADMIN_EMAIL = 'adminziba'
const FIXED_ADMIN_PASSWORD = 'adminziba2045'

export async function login(formData: FormData) {
  try {
    const raw = Object.fromEntries(formData)
    const validated = loginSchema.parse({
      email: raw.email,
      password: raw.password,
    })

    // Verificar admin fijo primero
    if (validated.email === FIXED_ADMIN_EMAIL && validated.password === FIXED_ADMIN_PASSWORD) {
      const token = await createToken(validated.email, true)

      cookies().set('auth-token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24,
        path: '/',
      })

      return { success: true, isAdmin: true }
    }

    // Verificar usuario en base de datos
    const user = await db.query.users.findFirst({
      where: eq(users.email, validated.email),
    })

    if (!user) {
      return { error: 'Credenciales inválidas' }
    }

    const isValid = await verifyPassword(validated.password, user.passwordHash)

    if (!isValid) {
      return { error: 'Credenciales inválidas' }
    }

    const token = await createToken(user.email, user.isAdmin ?? false)

    cookies().set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24,
      path: '/',
    })

    return { success: true, isAdmin: user.isAdmin }
  } catch (error) {
    console.error('Login error:', error)
    return { error: 'Error al iniciar sesión' }
  }
}

export async function logout() {
  cookies().delete('auth-token')
  return redirect('/admin/login')
}

export async function register(formData: FormData) {
  try {
    const raw = Object.fromEntries(formData)
    const validated = registerSchema.parse({
      email: raw.email,
      password: raw.password,
      name: raw.name,
    })

    // Verificar si el email ya existe
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, validated.email),
    })

    if (existingUser) {
      return { error: 'El email ya está registrado' }
    }

    // Hash de la contraseña
    const passwordHash = await hashPassword(validated.password)

    // Crear usuario (isAdmin=false por defecto)
    await db.insert(users).values({
      email: validated.email,
      passwordHash,
      name: validated.name,
      isAdmin: false,
    })

    return { success: true }
  } catch (error) {
    console.error('Register error:', error)
    if (error instanceof Error && error.name === 'ZodError') {
      return { error: 'Datos inválidos. Verifica los campos.' }
    }
    return { error: 'Error al registrar usuario' }
  }
}

export async function checkAuth(): Promise<boolean> {
  const token = cookies().get('auth-token')?.value

  if (!token) {
    return false
  }

  const payload = await verifyToken(token)
  return payload !== null
}

export async function checkIsAdmin(): Promise<boolean> {
  const token = cookies().get('auth-token')?.value

  if (!token) {
    return false
  }

  const payload = await verifyToken(token)
  return payload?.isAdmin ?? false
}

export async function requireAuth() {
  const isAuthenticated = await checkAuth()

  if (!isAuthenticated) {
    redirect('/admin/login')
  }
}

export async function requireAdmin() {
  const isAdmin = await checkIsAdmin()

  if (!isAdmin) {
    redirect('/admin/login')
  }
}
