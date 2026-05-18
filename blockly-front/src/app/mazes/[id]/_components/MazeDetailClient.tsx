'use client'

import { BlockChip } from '@/components/ui/block-chip'
import { Icon } from '@/components/ui/icon'
import type { GetMazesId200 } from '@/http/api'
import copyToClipboard from 'copy-to-clipboard'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { useIncrementExecutions } from '@/hooks/use-increment-executions'

dayjs.locale('pt-br')

type Props = { maze: GetMazesId200 }

const CHECKER = 'repeating-conic-gradient(hsl(42,28%,86%) 0% 25%, hsl(42,28%,80%) 0% 50%) 0 0 / 24px 24px'

export default function MazeDetailClient({ maze }: Props) {
  const [imgLoaded, setImgLoaded] = useState(false)
  const [imgError, setImgError] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  const levels = useMemo(() => getLevels(maze.levels), [maze.levels])

  useEffect(() => {
    const img = imgRef.current
    if (!img) return
    if (img.complete) {
      if (img.naturalWidth === 0) setImgError(true)
      else setImgLoaded(true)
    }
  }, [])
  const levelCount = Math.max(levels.length, 1)
  const incrementExecutions = useIncrementExecutions()

  const handlePlay = () => {
    incrementExecutions.mutate({ id: maze.id, executions: maze.executions + 1 })
    window.location.href = `/play/${maze.id}?level=1`
  }

  const handleCopy = () => {
    copyToClipboard(`${window.location.origin}/mazes/${maze.id}`)
    toast.success('Link copiado!')
  }

  return (
    <main className="min-h-[calc(100vh-72px)] bg-background px-6 py-7 lg:px-9">
      <div className="mb-4 text-xs text-ink-3">
        <Link href="/" className="text-ink-3 hover:text-ink">
          Inicio
        </Link>
        <span className="px-2">›</span>
        <span className="text-ink-2">{maze.name}</span>
      </div>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,760px)_minmax(320px,1fr)]">
        <section className="min-w-0 justify-self-start">
          <div className="w-fit max-w-full rounded-[14px] border border-border bg-surface p-4 shadow-[0_1px_0_0_hsl(var(--border)),0_8px_24px_-16px_hsl(var(--ink)/0.2)]">
            <button
              type="button"
              onClick={handlePlay}
              className="relative flex max-w-full items-center justify-center overflow-hidden rounded-[10px] border border-border bg-surface"
              title="Clique para jogar"
            >
            {!imgLoaded && !imgError && (
              <div className="absolute inset-0 z-10 grid min-h-[240px] min-w-[320px] place-items-center bg-surface">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-ink/20 border-t-ink" />
              </div>
            )}

            {imgError ? (
              <div
                className="flex items-center justify-center"
                style={{ width: 700, height: 600, maxHeight: 560, maxWidth: '100%', background: CHECKER }}
              >
                <span className="font-mono text-xs text-ink/30">sem imagem de fundo</span>
              </div>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                ref={imgRef}
                src={maze.previewUrl ?? maze.imageUrl}
                alt={maze.name}
                className={`block h-auto max-h-[560px] max-w-full transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setImgLoaded(true)}
                onError={() => { setImgLoaded(true); setImgError(true) }}
              />
            )}

            </button>
          </div>
        </section>

        <aside className="flex flex-col gap-[18px]">
          <div>
            <BlockChip color="funcs" size="sm" className="mb-3 after:hidden">
              cod. {maze.code}
            </BlockChip>
            <h1 className="font-display text-[34px] font-semibold leading-tight tracking-tight text-ink">
              {maze.name}
            </h1>
            <div className="mt-2 flex items-center gap-2 text-[13px] text-ink-3">
              por <span className="font-medium text-ink-2">{maze.user?.name ?? 'Anonimo'}</span>
              <span>·</span>
              <span>{dayjs(maze.createdAt).format('DD/MM/YYYY')}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Stat label="niveis" value={levelCount} color="vars" />
            <Stat label="jogadas" value={maze.executions} color="loops" />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={handlePlay}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blockly-motion px-5 text-sm font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.18),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition hover:-translate-y-0.5 sm:flex-1 sm:w-auto"
            >
              <Icon name="play" className="h-4 w-4" />
              Jogar agora
            </button>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-ink-2 px-5 text-sm font-semibold text-ink-2 transition hover:bg-surface-2 sm:w-auto"
            >
              <Icon name="copy" className="h-4 w-4" />
              Copiar link
            </button>
          </div>

        </aside>
      </div>
    </main>
  )
}

function Stat({
  label,
  value,
  color,
}: {
  label: string
  value: string | number
  color: 'vars' | 'loops'
}) {
  const borderColor = {
    vars: 'border-t-blockly-vars',
    loops: 'border-t-blockly-loops',
  }[color]

  return (
    <div className={`rounded-[10px] border border-t-4 border-border ${borderColor} bg-surface px-3.5 py-3`}>
      <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-3">{label}</div>
      <div className="mt-1 font-display text-[22px] font-semibold leading-none text-ink">{value}</div>
    </div>
  )
}

function getLevels(levels: unknown): unknown[] {
  if (Array.isArray(levels)) return levels
  if (typeof levels === 'string') {
    try {
      const parsed = JSON.parse(levels)
      return Array.isArray(parsed) ? parsed : []
    } catch {
      return []
    }
  }
  return []
}

function getLevelSize(level: unknown, index: number) {
  if (level && typeof level === 'object') {
    const record = level as Record<string, unknown>
    const width = record.width ?? record.cols ?? record.columns
    const height = record.height ?? record.rows
    if (typeof width === 'number' && typeof height === 'number') return `${width}x${height}`
  }

  return index === 0 ? '8x8' : index === 1 ? '10x10' : '12x12'
}
