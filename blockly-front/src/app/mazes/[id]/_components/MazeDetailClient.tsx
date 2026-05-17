'use client'

import { useState } from 'react'
import Image from 'next/image'
import { FullMaze } from '@/types'
import { FiCopy, FiPlay, FiZap, FiAward } from 'react-icons/fi'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import toast from 'react-hot-toast'
import copyToClipboard from 'copy-to-clipboard'

dayjs.locale('pt-br')

type Props = { maze: FullMaze }

export default function MazeDetailClient({ maze }: Props) {
  const [imgLoaded, setImgLoaded] = useState(false)

  const levels = JSON.stringify(maze.levels)
  const levelCount = Array.isArray(maze.levels)
    ? maze.levels.length
    : (JSON.parse(levels) as unknown[]).length

  const handlePlay = () => {
    fetch(`/api/mazes/${maze.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ executions: maze.executions + 1 }),
    }).catch(() => {})

    // page.tsx fetches maze data server-side — only pass level number
    window.location.href = `/play/${maze.id}?level=1`
  }

  const handleCopy = () => {
    copyToClipboard(`${window.location.origin}/mazes/${maze.id}`)
    toast.success('Link copiado!')
  }

  const stats = [
    { label: 'níveis', value: levelCount },
    { label: 'execuções', value: maze.executions },
    { label: 'criado em', value: dayjs(maze.createdAt).format('DD/MM/YYYY') },
    { label: 'código', value: maze.code, mono: true },
  ]

  return (
    <div className="animate-fade-up">
      <p className="tag-mono mb-4">// detalhes do jogo</p>

      <div className="grid md:grid-cols-5 gap-8 items-start">

        {/* ── Imagem de preview ── */}
        <div className="md:col-span-3">
          <div
            className="relative w-full overflow-hidden rounded-lg border border-border group cursor-pointer"
            style={{ aspectRatio: '16/9' }}
            onClick={handlePlay}
            role="button"
            title="Clique para jogar"
          >
            {/* Spinner while loading */}
            {!imgLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-card z-10">
                <div className="w-8 h-8 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
              </div>
            )}

            <Image
              src={maze.imageUrl}
              alt={maze.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              onLoad={() => setImgLoaded(true)}
              unoptimized
            />

            {/* Dark overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

            {/* "Press Start" overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div
                className="flex items-center justify-center w-16 h-16 rounded-full border-2 border-primary bg-primary/20 text-primary"
                style={{ boxShadow: '0 0 32px hsl(142 76% 42% / 0.5)' }}
              >
                <FiPlay className="w-7 h-7 ml-1" />
              </div>
              <span
                className="font-mono text-xs tracking-[0.3em] uppercase text-primary/90"
                style={{ textShadow: '0 0 10px hsl(142 76% 42% / 0.6)' }}
              >
                press start
              </span>
            </div>

            {/* Código */}
            <span className="absolute bottom-3 left-3 font-mono text-[10px] tracking-widest text-primary bg-black/70 px-2 py-1 rounded pointer-events-none">
              {maze.code}
            </span>
          </div>

          {/* Legenda */}
          <p className="mt-2 text-center font-mono text-[10px] text-muted-foreground/50">
            clique na imagem ou no botão para jogar · o jogo abre em tela cheia
          </p>
        </div>

        {/* ── Painel de info ── */}
        <div className="md:col-span-2 flex flex-col gap-4">

          <div className="animate-fade-up-1">
            <h1 className="font-display font-bold text-2xl mb-1">{maze.name}</h1>
            <p className="font-mono text-xs text-muted-foreground">
              por <span className="text-foreground">{maze.user?.name ?? 'Anônimo'}</span>
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-2 animate-fade-up-2">
            {stats.map(({ label, value, mono }) => (
              <div key={label} className="panel p-3">
                <p className="font-mono text-[10px] text-muted-foreground tracking-widest uppercase mb-0.5">
                  {label}
                </p>
                <p className={`font-semibold text-sm ${mono ? 'font-mono text-primary' : ''}`}>
                  {value}
                </p>
              </div>
            ))}
          </div>

          {/* Play button */}
          <button
            onClick={handlePlay}
            className="glow-btn w-full flex items-center justify-center gap-2 rounded border border-primary/50 bg-primary/10 py-3 font-display font-semibold text-primary hover:bg-primary/20 transition-all text-base tracking-wide animate-fade-up-3"
          >
            <FiPlay className="w-4 h-4" /> Jogar agora
          </button>

          {/* Info */}
          <div className="panel animate-fade-up-4 space-y-2">
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
              <FiZap className="w-3 h-3 text-primary shrink-0" />
              Programação visual com blocos Blockly
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
              <FiAward className="w-3 h-3 text-primary shrink-0" />
              {levelCount} {levelCount === 1 ? 'nível' : 'níveis'} para completar
            </div>
          </div>

          {/* Share */}
          <button
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 rounded border border-border py-2 text-xs text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all font-mono animate-fade-up-4"
          >
            <FiCopy className="w-3 h-3" /> Copiar link do jogo
          </button>
        </div>
      </div>
    </div>
  )
}
