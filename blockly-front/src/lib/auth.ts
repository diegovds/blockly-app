import { cookies } from 'next/headers'
import { getUsers, type GetUsers200 } from '@/http/api'
import { isSessionRejectionError } from './fetch-client'
import { PROFILE_PAGE_LIMIT } from './profile-query'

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
  const { session } = await getSessionState()
  return session
}

export async function getSessionState(): Promise<{
  session: Session | null
  hasRejectedAuthToken: boolean
}> {
  const token = await getToken()
  if (!token) return { session: null, hasRejectedAuthToken: false }

  try {
    const user = await getUsers(
      { page: 1, limit: PROFILE_PAGE_LIMIT },
      { headers: { Authorization: `Bearer ${token}` } },
    )
    return { session: { user, token }, hasRejectedAuthToken: false }
  } catch (error) {
    // 404: o token é válido, mas o usuário não existe mais (conta excluída
    // ou banco recriado pelo seed). O cookie também tem de sair
    return {
      session: null,
      hasRejectedAuthToken: isSessionRejectionError(error),
    }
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
