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
  const authorName = authorNameProp ?? maze.user?.name ?? 'desconhecido'
  const levelCount = getLevelCount(maze)
  const imageSrc = maze.previewUrl || maze.imageUrl

  return (
    <article
      className="maze-card group relative flex animate-fade-up flex-col"
      style={{ animationDelay: delay }}
    >
      {/* Delete icon — aparece no hover, canto superior direito */}
      {onDelete && (
        <button
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onDelete()
          }}
          aria-label="Excluir jogo"
          className="absolute right-2 top-2 z-20 grid h-7 w-7 place-items-center rounded-md bg-ink/60 text-white/70 backdrop-blur-sm transition-all duration-200 hover:bg-blockly-danger hover:text-white md:opacity-0 md:group-hover:opacity-100"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14H6L5 6" />
            <path d="M10 11v6M14 11v6" />
            <path d="M9 6V4h6v2" />
          </svg>
        </button>
      )}

      {/* Imagem */}
      <Link
        href={`/mazes/${maze.id}`}
        className="relative block overflow-hidden bg-[#d8d2bf]"
        style={{ aspectRatio: '4 / 3' }}
      >
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 grid place-items-center">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-ink/20 border-t-ink/60" />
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
            className={`object-cover transition-all duration-500 group-hover:scale-[1.04] ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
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

        {/* Overlay play no hover */}
        <div className="absolute inset-0 flex items-center justify-center bg-ink/0 transition-all duration-300 group-hover:bg-ink/45">
          <div className="flex h-11 w-11 scale-75 items-center justify-center rounded-full bg-white/95 text-ink opacity-0 shadow-[0_4px_20px_rgba(0,0,0,0.35)] transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
              <polygon points="5 3 19 12 5 21 5 3" />
            </svg>
          </div>
        </div>

        {/* Badge de código */}
        <span className="absolute left-2 top-2 rounded bg-blockly-funcs px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-white shadow-[0_1px_3px_rgba(0,0,0,0.25)]">
          #{maze.code}
        </span>
      </Link>

      {/* Info */}
      <Link
        href={`/mazes/${maze.id}`}
        className="flex flex-1 flex-col gap-2 p-3.5 transition-colors hover:bg-surface-2/60"
      >
        <h3 className="line-clamp-2 min-h-[36px] font-display text-[14.5px] font-semibold leading-snug text-ink">
          {maze.name}
        </h3>

        <div className="flex items-center gap-3 text-[11px] text-ink-3">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-blockly-vars" />
            {levelCount} {levelCount === 1 ? 'nível' : 'níveis'}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-blockly-loops" />
            {maze.executions} {maze.executions === 1 ? 'jogada' : 'jogadas'}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[11px] text-ink-3">
            por <span className="font-medium text-ink-2">{authorName}</span>
          </span>
          <span className="font-mono text-[10px] text-ink-3">
            {dayjs(maze.createdAt).format('DD/MM/YY')}
          </span>
        </div>
      </Link>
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
