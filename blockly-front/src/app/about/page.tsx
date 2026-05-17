import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'My BLOCKLY Maze | Sobre',
  description: 'Sobre a plataforma My BLOCKLY Maze.',
}

export default function About() {
  return (
    <div className="max-w-2xl py-8">
      <p className="tag-mono mb-2 animate-fade-up">// sobre a plataforma</p>
      <h1 className="font-display font-bold text-3xl mb-8 animate-fade-up-1">My BLOCKLY Maze</h1>

      <div className="space-y-6 animate-fade-up-2">
        {[
          {
            title: '01 / O que é',
            text: 'Uma plataforma para criar e compartilhar jogos de labirinto. Os labirintos usam programação visual com blocos (Blockly) — você arrasta blocos de código para guiar o personagem pelo caminho.'
          },
          {
            title: '02 / Como funciona',
            text: 'No editor você define o mapa do labirinto, escolhe uma imagem de fundo e cria múltiplos níveis. Ao salvar, o jogo fica disponível para toda a comunidade jogar e compartilhar através de um código único.'
          },
          {
            title: '03 / Por que blocos',
            text: 'A programação em blocos torna o desafio acessível para qualquer pessoa — sem precisar escrever código. É educativo, divertido e mantém o foco na lógica do problema.'
          },
        ].map(({ title, text }) => (
          <div key={title} className="panel space-y-2">
            <p className="font-mono text-xs text-primary tracking-widest">{title}</p>
            <p className="text-muted-foreground leading-relaxed">{text}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-3 mt-10 animate-fade-up-3">
        <Link
          href="/mazes/create"
          className="glow-btn inline-flex items-center gap-2 rounded border border-primary/50 bg-primary/10 px-6 py-2.5 font-semibold text-primary hover:bg-primary/20 transition-all"
        >
          ▣ Criar jogo
        </Link>
        <Link
          href="/"
          className="inline-flex items-center rounded border border-border px-6 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:border-primary/30 transition-all"
        >
          Ver jogos
        </Link>
      </div>
    </div>
  )
}
