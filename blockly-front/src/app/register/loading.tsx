import { AuthFormSkeleton } from '@/components/AuthFormSkeleton'
import { REGISTER_INTRO } from '@/components/AuthIntro'
import { PASSWORD_MIN } from '@/lib/auth-schemas'

// Enquanto o servidor confere a sessão: o cartão do cadastro, já completo
export default function Loading() {
  return (
    <AuthFormSkeleton
      variant="register"
      intro={REGISTER_INTRO}
      fields={[
        {
          label: 'Nome',
          placeholder: 'Maria Silva',
          hint: 'Aparece nos jogos que você publicar.',
        },
        { label: 'E-mail', placeholder: 'voce@email.com' },
        { label: 'Senha', hint: `Pelo menos ${PASSWORD_MIN} caracteres.` },
        { label: 'Confirmar senha' },
      ]}
      submitLabel="Criar conta"
      status="Carregando o cadastro…"
    />
  )
}
