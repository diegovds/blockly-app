'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Maze } from '@/types'
import { Trash2, Play } from 'lucide-react'
import { useState } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'

dayjs.locale('pt-br')

type Props = {
  maze: Maze
  onDelete?: () => void
  index?: number
}

export default function MazeCard({ maze, onDelete, index = 0 }: Props) {
  const [imgLoaded, setImgLoaded] = useState(false)
  const delay = `${index * 60}ms`

  return (
    <article
      className="maze-card animate-fade-up"
      style={{ animationDelay: delay }}
    >
      {/* Image */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        {!imgLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          </div>
        )}
        <Image
          src={maze.imageUrl}
          alt={maze.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className={`object-cover transition-opacity duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgLoaded(true)}
          unoptimized
        />
        {/* Overlay topo */}
        <div className="absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-black/50 to-transparent" />
        {/* Código mono */}
        <span className="absolute top-2 right-2 font-mono text-[10px] tracking-widest text-primary bg-black/60 px-1.5 py-0.5 rounded">
          {maze.code}
        </span>
      </div>

      {/* Info */}
      <div className="p-3 space-y-2">
        <h3 className="font-display font-semibold text-sm leading-tight truncate">{maze.name}</h3>
        <p className="font-mono text-[10px] text-muted-foreground tracking-wider">
          {dayjs(maze.createdAt).format('DD/MM/YYYY')}
          <span className="mx-1.5 text-border">·</span>
          {maze.executions} exec.
        </p>
      </div>

      {/* Actions */}
      <div className="px-3 pb-3 flex gap-2">
        <Link
          href={`/mazes/${maze.id}`}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded border border-primary/40 bg-primary/8 py-1.5 text-xs font-semibold text-primary hover:bg-primary/15 hover:border-primary/60 transition-all glow-btn"
        >
          <Play className="w-3 h-3" /> Ver jogo
        </Link>
        {onDelete && (
          <button
            onClick={onDelete}
            className="inline-flex items-center justify-center rounded border border-destructive/30 bg-destructive/5 px-2.5 py-1.5 text-destructive hover:bg-destructive/15 transition-all"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>
    </article>
  )
}
