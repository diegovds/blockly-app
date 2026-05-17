'use client'

import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import { Icon } from '@/components/ui/icon'
import { Maze } from '@/types'

dayjs.locale('pt-br')

type Props = {
  maze: Maze
  onDelete?: () => void
  index?: number
}

export default function MazeCard({ maze, onDelete, index = 0 }: Props) {
  const [imgLoaded, setImgLoaded] = useState(false)
  const delay = `${index * 60}ms`
  const authorName = maze.user?.name ?? 'criador desconhecido'

  return (
    <article className="maze-card animate-fade-up flex flex-col" style={{ animationDelay: delay }}>
      <div className="relative overflow-hidden bg-[#d8d2bf]" style={{ aspectRatio: '4 / 3' }}>
        {!imgLoaded && (
          <div className="absolute inset-0 grid place-items-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-ink/20 border-t-ink" />
          </div>
        )}
        <Image
          src={maze.imageUrl}
          alt={maze.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 16vw"
          className={`object-cover transition-opacity duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgLoaded(true)}
          unoptimized
        />
        <span className="absolute left-2 top-2 rounded bg-blockly-funcs px-2 py-1 font-mono text-[10px] font-semibold tracking-widest text-white shadow-[0_1px_0_rgb(0_0_0_/_0.18)]">
          #{maze.code}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3.5">
        <h3 className="font-display text-[15px] font-semibold leading-tight text-ink">{maze.name}</h3>
        <div className="flex items-center gap-2 text-[11px] text-ink-3">
          <span>{dayjs(maze.createdAt).format('DD/MM/YYYY')}</span>
          <span className="h-1 w-1 rounded-full bg-border" />
          <span>{maze.executions} jogadas</span>
        </div>
        <div className="text-[11px] text-ink-3">
          por <span className="text-ink-2">{authorName}</span>
        </div>

        <div className="mt-1 flex gap-2">
          <Link
            href={`/mazes/${maze.id}`}
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-blockly-motion px-3 text-xs font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.18),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition hover:-translate-y-0.5"
          >
            <Icon name="play" size={13} />
            Jogar
          </Link>
          {onDelete && (
            <button
              onClick={onDelete}
              className="inline-flex h-8 items-center justify-center rounded-md border border-blockly-danger px-3 text-xs font-semibold text-blockly-danger transition hover:bg-blockly-danger/10"
            >
              <Icon name="trash" size={13} />
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
