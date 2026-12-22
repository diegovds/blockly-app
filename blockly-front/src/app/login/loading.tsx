import { AuthFormSkeleton } from '@/components/AuthFormSkeleton'
import { LOGIN_INTRO } from '@/components/AuthIntro'

// Enquanto o servidor confere a sessão: o cartão do login, já completo
export default function Loading() {
  return (
    <AuthFormSkeleton
      variant="login"
      intro={LOGIN_INTRO}
      fields={[
        { label: 'E-mail', placeholder: 'voce@email.com' },
        { label: 'Senha' },
      ]}
      submitLabel="Entrar"
      status="Carregando o login…"
    />
  )
}
