import { cn } from '@/lib/utils'
import Link from 'next/link'

type LogoMarkProps = {
  className?: string
  size?: number
}

export function LogoMark({ className, size = 32 }: LogoMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
    >
      {/* Block 1 — events yellow (topo) */}
      <rect
        x="1"
        y="2"
        width="17"
        height="7"
        rx="1.5"
        fill="hsl(var(--cat-events))"
      />
      {/* Notch saindo do bloco 1 */}
      <rect
        x="4.5"
        y="9"
        width="4"
        height="2"
        rx="0.75"
        fill="hsl(var(--cat-events))"
      />

      {/* Block 2 — loops green (meio) */}
      <rect
        x="6"
        y="11"
        width="17"
        height="7"
        rx="1.5"
        fill="hsl(var(--cat-loops))"
      />
      {/* Socket recebendo o notch do bloco 1 */}
      <rect
        x="4.5"
        y="10.5"
        width="4"
        height="1"
        rx="0.5"
        fill="hsl(var(--cat-loops))"
        opacity="0.6"
      />
      {/* Notch saindo do bloco 2 */}
      <rect
        x="9.5"
        y="18"
        width="4"
        height="2"
        rx="0.75"
        fill="hsl(var(--cat-loops))"
      />

      {/* Block 3 — funcs purple (base) */}
      <rect
        x="11"
        y="20"
        width="17"
        height="7"
        rx="1.5"
        fill="hsl(var(--cat-funcs))"
      />
      {/* Socket recebendo o notch do bloco 2 */}
      <rect
        x="9.5"
        y="19.5"
        width="4"
        height="1"
        rx="0.5"
        fill="hsl(var(--cat-funcs))"
        opacity="0.6"
      />
    </svg>
  )
}

type BrandProps = {
  dark?: boolean
  className?: string
}

export function BrandLogo({ dark = false, className }: BrandProps) {
  return (
    <Link
      href="/"
      className={cn(
        'flex items-center gap-2.5 font-display font-semibold tracking-tight',
        dark ? 'text-white' : 'text-ink',
        className,
      )}
    >
      <LogoMark />
      <span className="inline-flex items-baseline gap-1">
        <span
          className={cn(
            'text-[15px] font-light opacity-70',
            dark ? 'text-white' : 'text-ink',
          )}
        >
          My
        </span>
        <span
          className="text-[18px] font-semibold"
          style={{ color: 'hsl(var(--cat-loops))' }}
        >
          BLOCKLY
        </span>
        <span
          className={cn(
            'text-[15px] font-light opacity-70',
            dark ? 'text-white' : 'text-ink',
          )}
        >
          Maze
        </span>
      </span>
    </Link>
  )
}
