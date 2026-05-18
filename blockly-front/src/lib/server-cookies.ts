import { cookies } from 'next/headers'

export const getServerAuthToken = async (): Promise<string | null> => {
  const cookiesStore = await cookies()
  return cookiesStore.get('auth-token')?.value ?? null
}

export const setServerAuthToken = async (token: string) => {
  const cookiesStore = await cookies()
  cookiesStore.set('auth-token', token, {
    httpOnly: true,
    maxAge: 60 * 60 * 24 * 30, // 30 dias em segundos
    path: '/',
    sameSite: 'lax',
  })
}

export const clearServerAuthToken = async () => {
  const cookiesStore = await cookies()
  cookiesStore.set('auth-token', '', {
    httpOnly: true,
    maxAge: 0,
    path: '/',
    sameSite: 'lax',
  })
}
