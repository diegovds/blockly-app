'use client'

import {
  parseLevels,
  renderLevelPreview,
  type PreviewFrame,
} from '@/utils/level-preview'
import { useEffect, useMemo, useState } from 'react'

type LevelPreview =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; src: string }
  | { status: 'unavailable' }

/**
 * Desenho do primeiro nível, para labirintos sem imagem de preview.
 * Só desenha quando `enabled`, para não gastar canvas com quem tem imagem.
 */
export function useLevelPreview(
  levels: unknown,
  enabled: boolean,
  frame: PreviewFrame = 'full',
): LevelPreview {
  const firstLevel = useMemo(() => parseLevels(levels)[0], [levels])
  const [preview, setPreview] = useState<LevelPreview>({ status: 'idle' })

  useEffect(() => {
    if (!enabled) {
      setPreview({ status: 'idle' })
      return
    }
    if (!firstLevel) {
      setPreview({ status: 'unavailable' })
      return
    }

    let ignore = false
    setPreview({ status: 'loading' })
    renderLevelPreview(firstLevel, frame)
      .then((src) => {
        if (!ignore) setPreview({ status: 'ready', src })
      })
      .catch(() => {
        if (!ignore) setPreview({ status: 'unavailable' })
      })

    return () => {
      ignore = true
    }
  }, [enabled, firstLevel, frame])

  return preview
}
