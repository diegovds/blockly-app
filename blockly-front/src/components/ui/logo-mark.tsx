import Link from 'next/link'
import { cn } from '@/lib/utils'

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
    >
      <rect
        x="2"
        y="3"
        width="14"
        height="9"
        rx="2"
        fill="hsl(var(--cat-motion))"
      />
      <rect
        x="9"
        y="12"
        width="14"
        height="9"
        rx="2"
        fill="hsl(var(--cat-loops))"
      />
      <rect
        x="16"
        y="21"
        width="14"
        height="9"
        rx="2"
        fill="hsl(var(--cat-funcs))"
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
        'flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight',
        dark ? 'text-white' : 'text-ink',
        className,
      )}
    >
      <LogoMark />
      <span className="inline-flex gap-1">
        <span className="font-normal">My</span>
        <span className="font-bold">BLOCKLY</span>
        <span className="font-normal">Maze</span>
      </span>
    </Link>
  )
}
