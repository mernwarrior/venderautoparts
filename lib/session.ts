import jwt from 'jsonwebtoken'

const secretKey = process.env.JWT_SECRET || 'fallback-secret-key'

export interface SessionPayload {
  userId: string
  role: 'user' | 'admin'
}

export function encrypt(payload: SessionPayload) {
  return jwt.sign(
    { userId: payload.userId, role: payload.role },
    secretKey,
    { expiresIn: '7d' }
  )
}

export function decrypt(session: string) {
  try {
    return jwt.verify(session, secretKey) as SessionPayload & { iat: number; exp: number }
  } catch {
    return null
  }
}
