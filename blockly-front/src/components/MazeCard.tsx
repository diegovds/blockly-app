'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Maze } from '@/types'
import { Card, CardContent, CardFooter } from './ui/card'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Calendar, Trash2 } from 'lucide-react'
import { Skeleton } from './ui/skeleton'
import { useInView } from 'framer-motion'
import { useRef, useState } from 'react'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'

dayjs.locale('pt-br')

type Props = {
  maze: Maze
  onDelete?: () => void
}

export default function MazeCard({ maze, onDelete }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const isInView = useInView(ref, { once: true })
  const [imgLoaded, setImgLoaded] = useState(false)

  return (
    <Card
      ref={ref}
      className="overflow-hidden transition-all duration-300"
      style={{ opacity: isInView ? 1 : 0, transform: isInView ? 'translateY(0)' : 'translateY(16px)' }}
    >
      <div className="relative aspect-video bg-muted">
        {!imgLoaded && <Skeleton className="absolute inset-0" />}
        <Image
          src={maze.imageUrl}
          alt={maze.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className={`object-cover transition-opacity duration-300 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgLoaded(true)}
        />
      </div>

      <CardContent className="pt-3 pb-2 space-y-1">
        <h3 className="font-semibold truncate">{maze.name}</h3>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Calendar className="w-3 h-3" />
          {dayjs(maze.createdAt).format('DD/MM/YYYY')}
        </div>
        <Badge variant="outline" className="font-mono text-xs">{maze.code}</Badge>
      </CardContent>

      <CardFooter className="gap-2 pb-3">
        <Button asChild size="sm" className="flex-1">
          <Link href={`/mazes/${maze.id}`}>Detalhes</Link>
        </Button>
        {onDelete && (
          <Button size="sm" variant="destructive" onClick={onDelete}>
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
