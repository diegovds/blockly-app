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

  const response = await fetch(url, {
    ...init,
    headers: headersObj,
  })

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
      data?.message ?? `HTTP error ${response.status}`,
      Boolean(token),
    )
  }

  return data as T
}
