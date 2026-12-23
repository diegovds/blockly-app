import { getAuthState } from '@/actions/get-auth-state'
import { env } from './env'

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly hasAuthToken = false,
  ) {
    super(message)
    this.name = 'HttpError'
  }
}

function getErrorStatus(error: unknown) {
  if (typeof error !== 'object' || error === null || !('status' in error)) {
    return null
  }

  return typeof error.status === 'number' ? error.status : null
}

export function isAuthRejectionError(error: unknown) {
  const status = getErrorStatus(error)
  return status === 401 || status === 403
}

export function isAuthenticatedSessionRejectionError(error: unknown) {
  return (
    isAuthRejectionError(error) &&
    typeof error === 'object' &&
    error !== null &&
    'hasAuthToken' in error &&
    error.hasAuthToken === true
  )
}

export function isSessionRejectionError(error: unknown) {
  const status = getErrorStatus(error)
  return status === 401 || status === 403 || status === 404
}

/** Mensagens para quando o back não manda uma escrita para o usuário */
export const ERROR_MESSAGES = {
  network: 'Sem conexão com o servidor. Confira a internet e tente de novo.',
  server: 'O servidor teve um problema. Tente de novo em instantes.',
  session: 'Sua sessão expirou. Entre de novo para continuar.',
  generic: 'Algo deu errado. Tente de novo.',
} as const

/**
 * Texto de erro pronto para um toast. Só um HttpError traz mensagem
 * pensada para o usuário; qualquer outro erro (bug, falha do navegador)
 * fica no texto de reserva, para nunca mostrar inglês técnico.
 */
export function getErrorMessage(
  error: unknown,
  fallback: string = ERROR_MESSAGES.generic,
) {
  return error instanceof HttpError && error.message ? error.message : fallback
}

function messageFor(status: number, data: unknown) {
  if (status >= 500) return ERROR_MESSAGES.server
  const message =
    typeof data === 'object' && data !== null && 'message' in data
      ? data.message
      : null
  return typeof message === 'string' && message
    ? message
    : ERROR_MESSAGES.generic
}

export const customFetch = async <T>(
  input: RequestInfo,
  init?: RequestInit,
): Promise<T> => {
  const baseUrl = env.NEXT_PUBLIC_BACKEND_URL
  const { token } = await getAuthState()

  const url =
    typeof input === 'string'
      ? `${baseUrl}${input}`
      : `${baseUrl}${input.toString()}`

  const headersObj: Record<string, string> = {
    ...(token && { Authorization: `Bearer ${token}` }),
  }

  if (init?.headers) {
    Object.assign(headersObj, init.headers)
  }

  if (init?.body && !(init.body instanceof FormData)) {
    headersObj['Content-Type'] = 'application/json'
  }

  let response: Response
  try {
    response = await fetch(url, {
      ...init,
      headers: headersObj,
    })
  } catch (error) {
    // Requisição cancelada não é erro de rede: segue como está
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    // Sem rede, back fora do ar ou CORS: o fetch só dá um TypeError cru
    throw new HttpError(0, ERROR_MESSAGES.network, Boolean(token))
  }

  const text = await response.text()
  const data = text
    ? (() => {
        try {
          return JSON.parse(text)
        } catch {
          return null
        }
      })()
    : null

  if (!response.ok) {
    throw new HttpError(
      response.status,
      messageFor(response.status, data),
      Boolean(token),
    )
  }

  return data as T
}
