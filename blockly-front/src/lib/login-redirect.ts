const PARAM = 'next'

/** Só caminhos internos: impede que ?next= leve para outro site */
export function safeNextPath(value: string | null | undefined) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return null
  if (value.startsWith('/login') || value.startsWith('/register')) return null
  return value
}

/** Link para o login que traz a pessoa de volta a `from` depois de entrar */
export function loginHref(from: string) {
  const next = safeNextPath(from)
  return next ? `/login?${PARAM}=${encodeURIComponent(next)}` : '/login'
}

export const LOGIN_NEXT_PARAM = PARAM
