import { cookies } from 'next/headers'
import { getUsers, type GetUsers200 } from '@/http/api'

const COOKIE_NAME = 'auth-token'

export type Session = {
  user: GetUsers200
  token: string
}

export async function getToken(): Promise<string | null> {
  const store = await cookies()
  return store.get(COOKIE_NAME)?.value ?? null
}

export async function getSession(): Promise<Session | null> {
  const token = await getToken()
  if (!token) return null
  try {
    const user = await getUsers(
      { page: 1, limit: 12 },
      { headers: { Authorization: `Bearer ${token}` } },
    )
    return { user, token }
  } catch {
    return null
  }
}

export function setTokenCookie(token: string): {
  name: string
  value: string
  options: object
} {
  return {
    name: COOKIE_NAME,
    value: token,
    options: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    },
  }
}

export const COOKIE_NAME_EXPORT = COOKIE_NAME
