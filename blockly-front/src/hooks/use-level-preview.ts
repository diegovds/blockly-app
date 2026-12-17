'use client'

import {
  parseLevels,
  renderLevelPreview,
  type PreviewFrame,
} from '@/utils/level-preview'
import { useEffect, useMemo, useState } from 'react'

export type LevelPreview =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; src: string }
  | { status: 'unavailable' }

type Options = {
  /** Qual nível desenhar; o padrão é o primeiro */
  index?: number
  /** Sem fundo, para ir por cima da imagem de fundo do jogo */
  transparent?: boolean
}

/**
 * Desenho de um nível, para labirintos sem imagem de preview ou para os
 * níveis que a imagem salva não mostra. Só desenha quando `enabled`, para
 * não gastar canvas com quem não precisa.
 */
export function useLevelPreview(
  levels: unknown,
  enabled: boolean,
  frame: PreviewFrame = 'full',
  { index = 0, transparent = false }: Options = {},
): LevelPreview {
  const level = useMemo(() => parseLevels(levels)[index], [levels, index])
  const [preview, setPreview] = useState<LevelPreview>({ status: 'idle' })

  useEffect(() => {
    if (!enabled) {
      setPreview({ status: 'idle' })
      return
    }
    if (!level) {
      setPreview({ status: 'unavailable' })
      return
    }

    let ignore = false
    setPreview({ status: 'loading' })
    renderLevelPreview(level, frame, transparent)
      .then((src) => {
        if (!ignore) setPreview({ status: 'ready', src })
      })
      .catch(() => {
        if (!ignore) setPreview({ status: 'unavailable' })
      })

    return () => {
      ignore = true
    }
  }, [enabled, level, frame, transparent])

  return preview
}
