import Link from 'next/link'
import { Icon } from '@/components/ui/icon'
import { DeadEndMaze } from './_components/DeadEndMaze'
import {
  SystemMessage,
  primaryActionClass,
  secondaryActionClass,
} from './_components/SystemMessage'

// Endereço que não existe no site. Jogo inexistente (/mazes/:id e
// /play/:id) tem a própria tela: _components/MazeNotFound.tsx
export default function NotFound() {
  return (
    <SystemMessage
      label="// erro 404"
      title="Página não encontrada"
      description="Esse endereço não leva a nenhuma página do site. Confira se o link foi copiado inteiro."
      visual={<DeadEndMaze />}
    >
      <Link href="/" className={primaryActionClass}>
        <Icon name="arrowLeft" />
        Voltar ao início
      </Link>
      <Link href="/search" className={secondaryActionClass}>
        Buscar jogos
      </Link>
    </SystemMessage>
  )
}
