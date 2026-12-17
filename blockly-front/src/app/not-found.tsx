import Link from 'next/link'
import MazePreview from '@/components/MazePreview'
import { Icon } from '@/components/ui/icon'
import {
  SystemMessage,
  primaryActionClass,
  secondaryActionClass,
} from './_components/SystemMessage'

// Caminho que termina num beco sem saída: o personagem (2) chega ao fim do
// trilho e não há marcador de chegada.
const DEAD_END = [
  [0, 0, 0, 0, 0, 0, 0],
  [0, 1, 1, 1, 0, 0, 0],
  [0, 0, 0, 1, 0, 0, 0],
  [0, 0, 0, 1, 1, 2, 0],
  [0, 0, 0, 0, 0, 0, 0],
]

export default function NotFound() {
  return (
    <SystemMessage
      label="// erro 404"
      title="Labirinto não encontrado"
      description="Esta página não existe. Talvez o link esteja errado ou o jogo tenha sido removido."
      visual={
        <MazePreview
          maze={DEAD_END}
          className="h-auto w-full max-w-[240px] rounded-lg"
        />
      }
    >
      <Link href="/" className={primaryActionClass}>
        <Icon name="arrowLeft" />
        Voltar ao início
      </Link>
      <Link href="/mazes/create" className={secondaryActionClass}>
        Criar um jogo
      </Link>
    </SystemMessage>
  )
}
