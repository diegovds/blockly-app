import { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'My BLOCKLY Maze | Sobre',
  description: 'Sobre a plataforma My BLOCKLY Maze.',
}

export default function About() {
  return (
    <div className="max-w-2xl mx-auto py-12 space-y-6">
      <h1 className="text-3xl font-bold">Sobre a plataforma</h1>
      <p className="text-muted-foreground leading-relaxed">
        My BLOCKLY Maze é uma plataforma de criação e compartilhamento de jogos de labirinto.
        Os jogos utilizam programação baseada em blocos (Blockly) para que o jogador conduza
        um personagem até o objetivo.
      </p>
      <p className="text-muted-foreground leading-relaxed">
        Você pode criar seus próprios labirintos, definindo o mapa, múltiplos níveis e a
        imagem de fundo. Após salvar, o jogo fica disponível para toda a comunidade jogar e
        compartilhar.
      </p>
      <div className="flex gap-3 pt-2">
        <Button asChild>
          <Link href="/mazes/create">Criar jogo</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Ver jogos</Link>
        </Button>
      </div>
    </div>
  )
}
