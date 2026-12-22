import { z } from 'zod'

const clientEnvSchema = z.object({
  NEXT_PUBLIC_BACKEND_URL: z.url(),
  // Endereço público do site, base das URLs de compartilhamento (metadataBase).
  // Sem a variável, usa o domínio de produção
  NEXT_PUBLIC_SITE_URL: z.url().default('https://myblocklymaze.vercel.app'),
})

const clientEnv = {
  NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
}

// Valida as variáveis
export const env = clientEnvSchema.parse(clientEnv)
