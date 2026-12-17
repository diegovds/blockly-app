import MazePreview from '@/components/MazePreview'
import type { ReactNode } from 'react'

// Labirintos curtos e largos para a faixa do topo do cartão: o personagem
// (2) numa ponta e a chegada (3) na outra. Um para cada tela, para que as
// duas não pareçam a mesma.
const MAZES = {
  login: [
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 2, 1, 1, 0, 0, 1, 1, 3, 0],
    [0, 0, 0, 1, 1, 1, 1, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  ],
  register: [
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    [0, 2, 1, 0, 0, 1, 1, 1, 0, 0],
    [0, 0, 1, 1, 1, 1, 0, 1, 3, 0],
    [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  ],
}

/**
 * Login e cadastro: um cartão no centro, com um labirinto na faixa do topo e
 * o formulário abaixo. Igual no celular e no desktop.
 */
export function AuthLayout({
  variant,
  children,
}: {
  variant: keyof typeof MAZES
  children: ReactNode
}) {
  return (
    <div className="flex min-h-[calc(100dvh-72px)] items-start justify-center bg-background px-4 py-8 sm:items-center sm:px-6 sm:py-12">
      <div className="w-full max-w-[440px] overflow-hidden rounded-2xl border border-ink/10 bg-surface shadow-[0_12px_32px_-20px_hsl(var(--ink)/0.25)]">
        <MazePreview
          maze={MAZES[variant]}
          className="h-auto w-full border-b border-ink/10"
        />
        <div className="p-6 sm:p-8">{children}</div>
      </div>
    </div>
  )
}
