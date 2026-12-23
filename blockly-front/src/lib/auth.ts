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

/**
 * Quem está usando o app, perguntado ao back a cada página:
 * - authenticated: o token vale e o usuário existe
 * - anonymous: sem cookie
 * - rejected: o back recusou o token (401/403) ou o usuário sumiu (404);
 *   o cookie tem de sair
 * - unavailable: há token, mas o back não respondeu ou deu 5xx. Não dá
 *   para saber se a sessão vale, então ela não é tratada como encerrada:
 *   nada de mandar para o login, que também não funcionaria
 */
export type SessionState =
  | { status: 'authenticated'; session: Session }
  | { status: 'anonymous' }
  | { status: 'rejected' }
  | { status: 'unavailable'; name: string | null }

export async function getSessionState(): Promise<SessionState> {
  const token = await getToken()
  if (!token) return { status: 'anonymous' }

  try {
    const user = await getUsers(
      { page: 1, limit: PROFILE_PAGE_LIMIT },
      { headers: { Authorization: `Bearer ${token}` } },
    )
    return { status: 'authenticated', session: { user, token } }
  } catch (error) {
    // 404: o token é válido, mas o usuário não existe mais (conta excluída
    // ou banco recriado pelo seed). O cookie também tem de sair
    if (isSessionRejectionError(error)) return { status: 'rejected' }
    return { status: 'unavailable', name: readTokenName(token) }
  }
}

/**
 * Nome gravado no token, só para exibir enquanto o back está fora. Lido sem
 * verificar a assinatura: não decide acesso a nada, e quem decide é o back
 */
function readTokenName(token: string): string | null {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split('.')[1] ?? '', 'base64url').toString('utf8'),
    )
    return typeof payload?.name === 'string' && payload.name.trim()
      ? payload.name
      : null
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
