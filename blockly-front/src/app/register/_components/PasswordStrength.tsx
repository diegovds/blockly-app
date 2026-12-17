import { PASSWORD_MIN } from '@/lib/auth-schemas'

const LEVELS = [
  { label: 'fraca', bar: 'bg-blockly-danger' },
  { label: 'razoável', bar: 'bg-blockly-vars' },
  { label: 'forte', bar: 'bg-blockly-loops' },
] as const

/**
 * 1: atinge o mínimo. 2: mistura letras e números. 3: e tem 12 ou mais.
 * Abaixo do mínimo não mostra nada, o erro do campo já explica.
 */
function score(password: string) {
  if (password.length < PASSWORD_MIN) return 0
  const mixed = /[A-Za-z]/.test(password) && /\d/.test(password)
  if (!mixed) return 1
  return password.length >= 12 ? 3 : 2
}

export function PasswordStrength({ password }: { password: string }) {
  const value = score(password)
  const level = value > 0 ? LEVELS[value - 1] : null

  // Sem nada digitado, as barras vazias seriam só ruído.
  if (!password) return null

  return (
    <div className="flex items-center gap-3" aria-live="polite">
      <div className="flex flex-1 gap-1">
        {LEVELS.map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              level && i < value ? level.bar : 'bg-ink/10'
            }`}
          />
        ))}
      </div>
      <span className="w-24 text-right text-xs text-ink-3">
        {level ? `senha ${level.label}` : ''}
      </span>
    </div>
  )
}
