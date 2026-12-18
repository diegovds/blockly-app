import { Icon, type IconName } from '@/components/ui/icon'
import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

type Tone = 'success' | 'fail' | 'complete'

const tones: Record<Tone, { icon: IconName; color: string }> = {
  success: { icon: 'circleCheck', color: 'text-blockly-loops' },
  fail: { icon: 'circleX', color: 'text-blockly-danger' },
  complete: { icon: 'award', color: 'text-blockly-events' },
}

type Props = {
  tone: Tone
  title: string
  description: ReactNode
  /** Conteúdo extra entre o texto e a ação, como o código gerado */
  children?: ReactNode
  action: ReactNode
}

/** Resultado de uma execução, sobre o labirinto */
export default function ResultCard({
  tone,
  title,
  description,
  children,
  action,
}: Props) {
  const { icon, color } = tones[tone]

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-[hsl(219_46%_7%/0.8)] p-4 backdrop-blur-[2px] sm:p-6 lg:rounded-xl">
      <div
        role="status"
        className="w-full max-w-[420px] animate-[result-in_200ms_cubic-bezier(0.2,0,0,1)_both] rounded-2xl border border-white/10 bg-[hsl(219_46%_11%)] p-6 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-center gap-2">
          <Icon name={icon} size={18} className={color} />
          <h2 className="font-display text-xl font-medium leading-snug text-white/90">
            {title}
          </h2>
        </div>
        <div className="mt-2 text-sm leading-6 text-white/60">
          {description}
        </div>
        {children}
        <div className="mt-6">{action}</div>
      </div>
    </div>
  )
}

/** Botão de ação do cartão: verde para seguir, claro para tentar de novo */
export function resultActionClass(variant: 'primary' | 'neutral') {
  return cn(
    'flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium transition-[filter,background-color]',
    variant === 'primary'
      ? 'bg-blockly-loops-on-ink text-white hover:brightness-110'
      : 'bg-white/90 text-ink hover:bg-white',
  )
}

/** Programa montado com os blocos, traduzido para JavaScript */
export function GeneratedCode({ code }: { code: string }) {
  const lines = code.trim().split('\n')

  return (
    <figure className="mt-5 overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]">
      <figcaption className="flex items-center justify-between border-b border-white/10 px-3 py-2 text-xs">
        <span className="font-medium text-white/60">Código gerado</span>
        <span className="font-mono tabular-nums text-white/45">
          {lines.length} {lines.length === 1 ? 'linha' : 'linhas'}
        </span>
      </figcaption>
      <pre className="max-h-64 overflow-auto px-3 py-2.5 font-mono text-xs leading-relaxed sm:max-h-[400px]">
        {lines.map((line, i) => (
          <div key={i} className="grid grid-cols-[24px_1fr] gap-x-2.5">
            <span className="select-none text-right text-white/30">
              {i + 1}
            </span>
            <code className="whitespace-pre-wrap break-words text-white/75">
              {line || ' '}
            </code>
          </div>
        ))}
      </pre>
    </figure>
  )
}
