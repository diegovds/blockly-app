'use client'

import { useState } from 'react'
import Image from 'next/image'
import { FullMaze } from '@/types'
import { Copy, Play, ArrowLeft, Zap } from 'lucide-react'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import toast from 'react-hot-toast'
import copyToClipboard from 'copy-to-clipboard'

dayjs.locale('pt-br')

type Props = { maze: FullMaze }

export default function MazeDetailClient({ maze }: Props) {
  const [running, setRunning] = useState(false)
  const levels = JSON.stringify(maze.levels)
  const levelCount = Array.isArray(maze.levels) ? maze.levels.length : (JSON.parse(levels) as unknown[]).length

  const handlePlay = async () => {
    setRunning(true)
    fetch(`/api/mazes/${maze.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ executions: maze.executions + 1 }),
    }).catch(() => {})
  }

  const handleCopy = () => {
    copyToClipboard(`${window.location.origin}/mazes/${maze.id}`)
    toast.success('Link copiado!')
  }

  if (running) {
    return (
      <div className="fixed inset-0 z-50 bg-background flex flex-col">
        <div className="h-12 border-b border-border/60 flex items-center px-6 gap-4 bg-card/80 backdrop-blur-sm shrink-0">
          <button
            onClick={() => setRunning(false)}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar
          </button>
          <span className="font-display font-semibold text-sm text-primary">{maze.name}</span>
        </div>
        <iframe
          src={`https://myblocklymaze-game.vercel.app/maze.html?levels=${encodeURIComponent(levels)}&url_image=${encodeURIComponent(maze.imageUrl)}&reset=1`}
          className="flex-1 border-0"
          title={maze.name}
        />
      </div>
    )
  }

  return (
    <div className="animate-fade-up">
      <p className="tag-mono mb-4">// detalhes do jogo</p>

      <div className="grid md:grid-cols-5 gap-8 items-start">
        {/* Image — spans 3 cols */}
        <div className="md:col-span-3">
          <div className="relative aspect-video rounded-lg overflow-hidden border border-border">
            <Image
              src={maze.imageUrl}
              alt={maze.name}
              fill
              className="object-cover"
              unoptimized
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 font-mono text-xs tracking-widest text-primary bg-black/70 px-2 py-1 rounded">
              {maze.code}
            </span>
          </div>
        </div>

        {/* Info — spans 2 cols */}
        <div className="md:col-span-2 flex flex-col gap-5">
          <div>
            <h1 className="font-display font-bold text-2xl mb-1">{maze.name}</h1>
            <p className="font-mono text-xs text-muted-foreground">
              por <span className="text-foreground">{maze.user?.name ?? 'Anônimo'}</span>
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'níveis', value: levelCount },
              { label: 'execuções', value: maze.executions },
              { label: 'criado em', value: dayjs(maze.createdAt).format('DD/MM/YYYY') },
              { label: 'código', value: maze.code, mono: true },
            ].map(({ label, value, mono }) => (
              <div key={label} className="panel p-3">
                <p className="font-mono text-[10px] text-muted-foreground tracking-wider uppercase mb-0.5">{label}</p>
                <p className={`font-semibold text-sm ${mono ? 'font-mono text-primary' : ''}`}>{value}</p>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handlePlay}
              className="glow-btn flex-1 flex items-center justify-center gap-2 rounded border border-primary/50 bg-primary/10 py-2.5 font-semibold text-primary hover:bg-primary/20 transition-all"
            >
              <Play className="w-4 h-4" /> Jogar
            </button>
            <button
              onClick={handleCopy}
              className="flex items-center justify-center rounded border border-border bg-card px-3 py-2.5 text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all"
              title="Copiar link"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
            <Zap className="w-3 h-3 text-primary" />
            Programação visual com blocos Blockly
          </div>
        </div>
      </div>
    </div>
  )
}
