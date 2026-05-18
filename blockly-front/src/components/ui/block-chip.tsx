import type React from 'react'
import { cn } from '@/lib/utils'

type BlockChipColor =
  | 'motion'
  | 'loops'
  | 'logic'
  | 'funcs'
  | 'vars'
  | 'events'
  | 'danger'
type BlockChipSize = 'sm' | 'md' | 'lg'

const colors: Record<BlockChipColor, string> = {
  motion: 'bg-blockly-motion text-white',
  loops: 'bg-blockly-loops text-white',
  logic: 'bg-blockly-logic text-white',
  funcs: 'bg-blockly-funcs text-white',
  vars: 'bg-blockly-vars text-white',
  events: 'bg-blockly-events text-ink',
  danger: 'bg-blockly-danger text-white',
}

const sizes: Record<BlockChipSize, string> = {
  sm: 'h-7 px-3 text-xs',
  md: 'h-9 px-4 text-sm',
  lg: 'h-11 px-5 text-base',
}

type BlockChipProps = {
  children: React.ReactNode
  color?: BlockChipColor
  size?: BlockChipSize
  className?: string
}

export function BlockChip({
  children,
  color = 'motion',
  size = 'md',
  className,
}: BlockChipProps) {
  return (
    <span
      className={cn(
        'relative inline-flex items-center gap-2 rounded-md font-display font-semibold shadow-[inset_0_-2px_0_rgb(0_0_0_/_0.15),0_1px_0_rgb(0_0_0_/_0.08)]',
        'after:absolute after:bottom-[-5px] after:left-4 after:h-1.5 after:w-3.5 after:rounded-b after:bg-inherit after:shadow-[inset_0_-1px_0_rgb(0_0_0_/_0.15)]',
        colors[color],
        sizes[size],
        className,
      )}
    >
      {children}
    </span>
  )
}
