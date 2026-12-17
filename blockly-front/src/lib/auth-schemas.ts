import { z } from 'zod'

// Regras do back (PostUsersBody e PostUsersLoginBody no Orval)
const EMAIL_PATTERN =
  /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+\-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/

export const PASSWORD_MIN = 6

export const emailField = z
  .string()
  .trim()
  .regex(EMAIL_PATTERN, 'Informe um e-mail válido.')

export const passwordField = z
  .string()
  .min(PASSWORD_MIN, `Use pelo menos ${PASSWORD_MIN} caracteres.`)
