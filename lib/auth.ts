import bcrypt from 'bcryptjs'
import { createToken, verifyToken } from './jwt'

export { createToken, verifyToken }

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function getAdminCredentials(): {
  email: string
  passwordHash: string
} {
  return {
    email: process.env.ADMIN_EMAIL || 'admin@zibanails.com',
    passwordHash: process.env.ADMIN_PASSWORD_HASH || '',
  }
}
