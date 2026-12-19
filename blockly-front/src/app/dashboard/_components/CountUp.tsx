'use client'

import { useCountUp } from '@/hooks/use-count-up'
import { formatInteger, formatPercent } from '@/lib/format'
import { useRef } from 'react'

// Por nome, e não por função: o componente pode receber props de um Server
// Component. Os quadros intermediários arredondam (inteiro, ou 1% no percentual)
const FORMATS = {
  integer: (value: number) => formatInteger(Math.round(value)),
  percent: (value: number) => formatPercent(Math.round(value * 100) / 100),
}

type Props = { value: number; format: keyof typeof FORMATS }

/**
 * Um número que conta até o valor ao aparecer e ao mudar. Nasce em zero (o
 * hook explica por quê); o leitor de tela recebe só o valor final.
 */
export function CountUp({ value, format }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  useCountUp(ref, value, FORMATS[format])
  return (
    <>
      <span ref={ref} aria-hidden>
        {FORMATS[format](0)}
      </span>
      <span className="sr-only">{FORMATS[format](value)}</span>
    </>
  )
}
