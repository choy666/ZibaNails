import { SignJWT, jwtVerify } from 'jose'

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'fallback-secret-key-min-32-chars-long'
)

const JWT_EXPIRES_HOURS = parseInt(process.env.JWT_EXPIRES_HOURS || '24', 10)

export async function createToken(email: string, isAdmin: boolean = false): Promise<string> {
  return new SignJWT({ email, isAdmin })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${JWT_EXPIRES_HOURS}h`)
    .sign(JWT_SECRET)
}

export async function verifyToken(
  token: string
): Promise<{ email: string; isAdmin: boolean } | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return {
      email: payload.email as string,
      isAdmin: payload.isAdmin as boolean,
    }
  } catch {
    return null
  }
}
