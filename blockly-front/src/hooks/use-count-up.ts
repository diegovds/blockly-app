'use client'

import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react'

// No servidor o useLayoutEffect só avisa; lá nada anima mesmo
const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect

const DURATION = 1200
const easeOut = (t: number) => 1 - (1 - t) ** 3

/**
 * Conta do valor anterior (zero na primeira vez) até `target`, escrevendo
 * direto no texto do elemento a cada quadro, sem um render por quadro. O
 * elemento deve nascer mostrando zero (servidor e hidratação batem): se
 * nascesse com o valor final, ele apareceria pronto até o JS carregar e só
 * depois recomeçaria do zero. Quem pede menos movimento vê o número pronto.
 */
export function useCountUp(
  ref: RefObject<HTMLElement | null>,
  target: number,
  format: (value: number) => string,
) {
  const shown = useRef(0)
  const formatRef = useRef(format)

  useIsomorphicLayoutEffect(() => {
    formatRef.current = format
  })

  useIsomorphicLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const from = shown.current
    const write = (value: number) => {
      shown.current = value
      el.textContent = formatRef.current(value)
    }

    if (
      from === target ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      write(target)
      return
    }

    // Antes do primeiro quadro pintado: o número final não chega a piscar
    write(from)
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const progress = Math.min(1, (now - start) / DURATION)
      write(from + (target - from) * easeOut(progress))
      if (progress < 1) frame = requestAnimationFrame(tick)
    })
    // Só cancela: `shown` guarda onde parou, e a próxima contagem segue
    // dali (no StrictMode o efeito roda duas vezes e a segunda recomeça)
    return () => cancelAnimationFrame(frame)
  }, [ref, target])
}
