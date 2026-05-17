'use client'

import { useState } from 'react'
import Image from 'next/image'
import { FullMaze } from '@/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Calendar, Play, Copy, User } from 'lucide-react'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import toast from 'react-hot-toast'
import copyToClipboard from 'copy-to-clipboard'

dayjs.locale('pt-br')

type Props = { maze: FullMaze }

export default function MazeDetailClient({ maze }: Props) {
  const [running, setRunning] = useState(false)
  const levels = JSON.stringify(maze.levels)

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
      <div className="relative w-full" style={{ height: 'calc(100vh - 5rem)' }}>
        <Button
          variant="outline"
          className="absolute top-2 left-2 z-10"
          onClick={() => { setRunning(false); window.scrollTo(0, 0) }}
        >
          ← Voltar
        </Button>
        <iframe
          src={`https://myblocklymaze-game.vercel.app/maze.html?levels=${encodeURIComponent(levels)}&url_image=${encodeURIComponent(maze.imageUrl)}&reset=1`}
          className="w-full h-full border-0"
          title={maze.name}
        />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid md:grid-cols-2 gap-8">
        <div className="relative aspect-video rounded-lg overflow-hidden border">
          <Image src={maze.imageUrl} alt={maze.name} fill className="object-cover" />
        </div>
        <div className="flex flex-col gap-4">
          <h1 className="text-3xl font-bold">{maze.name}</h1>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">
              <User className="w-3 h-3 mr-1" />
              {maze.user?.name ?? 'Anônimo'}
            </Badge>
            <Badge variant="outline">
              <Calendar className="w-3 h-3 mr-1" />
              {dayjs(maze.createdAt).format('DD/MM/YYYY')}
            </Badge>
            <Badge variant="outline">
              {Array.isArray(maze.levels) ? maze.levels.length : JSON.parse(levels).length} {Array.isArray(maze.levels) && maze.levels.length === 1 ? 'nível' : 'níveis'}
            </Badge>
            <Badge variant="outline">{maze.executions} execuções</Badge>
          </div>
          <div className="flex items-center gap-2 mt-auto">
            <Badge variant="outline" className="font-mono text-sm">
              Código: {maze.code}
            </Badge>
          </div>
          <div className="flex gap-3">
            <Button onClick={handlePlay} className="flex-1">
              <Play className="w-4 h-4 mr-2" />
              Jogar
            </Button>
            <Button variant="outline" onClick={handleCopy}>
              <Copy className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
