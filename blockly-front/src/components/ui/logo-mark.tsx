import { cn } from '@/lib/utils'
import Link from 'next/link'
import { useId } from 'react'

type LogoMarkProps = {
  className?: string
  size?: number
}

// A solução típica de um labirinto, com as formas e as cores do editor do
// jogo: "repetir até chegar" (repetição, em C) envolve um "se caminho"
// (lógica, em C), que envolve um "mover para frente" (movimento).
// Entre os blocos sobra uma fresta de 1px, inclusive no contorno dos
// encaixes: a aba de cima entra só até a metade do recorte de baixo. É o que
// separa as cores em tamanho pequeno.
const BLOCKS = [
  {
    key: 'loop',
    color: '--block-loop',
    d: 'M3.5 2 H28.5 Q30 2 30 3.5 V7.5 Q30 9 28.5 9 H14 L13 11 H10 L9 9 H6 V26 H18.5 Q20 26 20 27.5 V28.5 Q20 30 18.5 30 H3.5 Q2 30 2 28.5 V3.5 Q2 2 3.5 2 Z',
  },
  {
    key: 'logic',
    color: '--block-logic',
    d: 'M8 10 H9 L10 12 H13 L14 10 H26 Q27 10 27 11 V14 Q27 15 26 15 H18 L17 17 H14 L13 15 H10 V22 H17 Q18 22 18 23 V24 Q18 25 17 25 H8 Q7 25 7 24 V11 Q7 10 8 10 Z',
  },
  {
    key: 'move',
    color: '--block-move',
    d: 'M12 16 H13 L14 18 H17 L18 16 H23 Q24 16 24 17 V20 Q24 21 23 21 H12 Q11 21 11 20 V17 Q11 16 12 16 Z',
  },
]

// O texto de cada bloco ("repetir até chegar", "se caminho", "mover"),
// reduzido a barras claras, como o rótulo aparece de longe
const LABELS = [
  { x: 4, y: 4.75, width: 14 },
  { x: 15.5, y: 11.75, width: 4 },
  { x: 18.5, y: 17.75, width: 4 },
]

export function LogoMark({ className, size = 32 }: LogoMarkProps) {
  const id = useId()

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
    >
      <defs>
        {BLOCKS.map((block) => (
          <clipPath key={block.key} id={`${id}-${block.key}`}>
            <path d={block.d} />
          </clipPath>
        ))}
      </defs>

      {/* Cada bloco com a borda de baixo mais escura, como no editor: a cor
          sobe 0,75px e deixa aparecer a sombra por baixo */}
      {BLOCKS.map((block) => (
        <g key={block.key} clipPath={`url(#${id}-${block.key})`}>
          <path d={block.d} fill={`hsl(var(${block.color}))`} />
          <path d={block.d} fill="black" fillOpacity={0.25} />
          <path
            d={block.d}
            transform="translate(0 -0.75)"
            fill={`hsl(var(${block.color}))`}
          />
        </g>
      ))}

      {LABELS.map((label) => (
        <rect
          key={label.x}
          x={label.x}
          y={label.y}
          width={label.width}
          height={1.5}
          rx={0.75}
          fill="white"
          fillOpacity={0.9}
        />
      ))}

      {/* Seletor de direção do "se caminho" (esquerda, direita, frente) */}
      <rect
        x={20.5}
        y={11}
        width={5}
        height={3}
        rx={1.5}
        fill="black"
        fillOpacity={0.2}
      />
      <path d="M22.25 12 H23.75 L23 13 Z" fill="white" fillOpacity={0.9} />
    </svg>
  )
}

type BrandProps = {
  dark?: boolean
  /** sm: versão menor, para o rodapé (ícone 24px, nome 16px) */
  small?: boolean
  className?: string
}

export function BrandLogo({
  dark = false,
  small = false,
  className,
}: BrandProps) {
  const quiet = cn(
    small ? 'text-[13px] font-normal' : 'text-[15px] font-normal',
    dark ? 'text-white/60' : 'text-ink-3',
  )

  return (
    <Link
      href="/"
      className={cn(
        'flex items-center font-display font-semibold tracking-tight',
        small ? 'gap-2' : 'gap-2.5',
        dark ? 'text-white' : 'text-ink',
        className,
      )}
    >
      <LogoMark size={small ? 24 : 36} />
      <span className="inline-flex items-baseline gap-1">
        <span className={quiet}>My</span>
        {/* Cor do link: branco no escuro. A cor da marca fica só no ícone */}
        <span
          className={
            small ? 'text-[16px] font-semibold' : 'text-[18px] font-semibold'
          }
        >
          BLOCKLY
        </span>
        <span className={quiet}>Maze</span>
      </span>
    </Link>
  )
}
