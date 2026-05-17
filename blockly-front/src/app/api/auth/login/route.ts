import { NextRequest, NextResponse } from 'next/server'
import { loginUser } from '@/lib/api'
import { setTokenCookie } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()
    const { token } = await loginUser(email, password)

    const cookie = setTokenCookie(token)
    const response = NextResponse.json({ ok: true })
    response.cookies.set(cookie.name, cookie.value, cookie.options as any)
    return response
  } catch (err: any) {
    return NextResponse.json({ message: err.message || 'Credenciais inválidas' }, { status: 401 })
  }
}
