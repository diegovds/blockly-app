import Link from 'next/link'
import { Icon } from '@/components/ui/icon'
import { DeadEndMaze } from './DeadEndMaze'
import {
  SystemMessage,
  primaryActionClass,
  secondaryActionClass,
} from './SystemMessage'

/**
 * Jogo que não existe (link errado ou jogo removido), nas rotas de detalhes
 * e de jogar. A busca aceita o código de 6 caracteres de cada jogo.
 */
export function MazeNotFound() {
  return (
    <SystemMessage
      label="// erro 404"
      title="Jogo não encontrado"
      description="O link pode estar incompleto, ou o autor removeu o jogo. Se você tem o código de 6 caracteres, procure por ele na busca."
      visual={<DeadEndMaze />}
    >
      <Link href="/" className={primaryActionClass}>
        <Icon name="arrowLeft" />
        Voltar ao início
      </Link>
      <Link href="/search" className={secondaryActionClass}>
        Buscar pelo código
      </Link>
    </SystemMessage>
  )
}
