'use client'

import type {
  GetMazes200,
  GetMazesId200,
  GetMazesSearch200CodeDataItem,
  GetMazesSearch200NameDataItem,
  GetUsers200MazesItem,
} from '@/http/api'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'

dayjs.locale('pt-br')

type Maze = (
  | GetMazes200['data'][number]
  | GetMazesSearch200CodeDataItem
  | GetMazesSearch200NameDataItem
  | GetUsers200MazesItem
) & {
  user?: GetMazesId200['user']
}

type Props = {
  maze: Maze
  onDelete?: () => void
  index?: number
  authorName?: string
}

const CHECKER =
  'repeating-conic-gradient(hsl(42,28%,86%) 0% 25%, hsl(42,28%,80%) 0% 50%) 0 0 / 24px 24px'

export default function MazeCard({
  maze,
  onDelete,
  index = 0,
  authorName: authorNameProp,
}: Props) {
  const [imgLoaded, setImgLoaded] = useState(false)
  const [imgError, setImgError] = useState(false)
  const delay = `${index * 60}ms`
  const authorName = authorNameProp ?? maze.user?.name ?? 'criador desconhecido'
  const levelCount = getLevelCount(maze)
  const imageSrc = maze.previewUrl || maze.imageUrl

  return (
    <article
      className="maze-card flex animate-fade-up flex-col"
      style={{ animationDelay: delay }}
    >
      <div
        className="relative overflow-hidden bg-[#d8d2bf]"
        style={{ aspectRatio: '4 / 3' }}
      >
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 grid place-items-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-ink/20 border-t-ink" />
          </div>
        )}
        {imgError || !imageSrc ? (
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{ background: CHECKER }}
          >
            <span className="font-mono text-[10px] text-ink/30">
              sem imagem
            </span>
          </div>
        ) : (
          <Image
            src={imageSrc}
            alt={maze.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 16vw"
            className={`object-cover transition-opacity duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              setImgLoaded(true)
              setImgError(true)
            }}
            loading={index === 0 ? 'eager' : 'lazy'}
            priority={index === 0}
            unoptimized
          />
        )}
        <span className="absolute left-2 top-2 rounded bg-blockly-funcs px-2 py-1 font-mono text-[10px] font-semibold tracking-widest text-white shadow-[0_1px_0_rgb(0_0_0_/_0.18)]">
          #{maze.code}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <h3 className="line-clamp-2 min-h-[36px] font-display text-[15px] font-semibold leading-tight text-ink">
          {maze.name}
        </h3>
        <div className="flex items-center gap-2 text-[11px] text-ink-3">
          <span>
            {levelCount} {levelCount === 1 ? 'nível' : 'níveis'}
          </span>
          <span className="h-1 w-1 rounded-full bg-border" />
          <span>{maze.executions} jogadas</span>
        </div>
        <div className="text-[11px] text-ink-3">
          por <span className="text-ink-2">{authorName}</span>
        </div>
        <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-3">
          {dayjs(maze.createdAt).format('DD/MM/YYYY')}
        </div>

        <div className="mt-1 flex gap-2">
          <Link
            href={`/mazes/${maze.id}`}
            className="inline-flex h-8 w-full items-center justify-center rounded-md border border-blockly-motion px-3 text-xs font-semibold text-blockly-motion transition hover:bg-blockly-motion/10"
          >
            Detalhes
          </Link>
          {onDelete && (
            <button
              onClick={onDelete}
              className="inline-flex h-8 w-full items-center justify-center rounded-md border border-blockly-danger px-3 text-xs font-semibold text-blockly-danger transition hover:bg-blockly-danger/10"
            >
              Excluir
            </button>
          )}
        </div>
      </div>
    </article>
  )
}

function getLevelCount(maze: Maze) {
  const levels = 'levels' in maze ? maze.levels : undefined
  if (Array.isArray(levels)) return levels.length
  if (typeof levels === 'string') {
    try {
      const parsed = JSON.parse(levels)
      return Array.isArray(parsed) ? parsed.length : 0
    } catch {
      return 0
    }
  }
  return 0
}
