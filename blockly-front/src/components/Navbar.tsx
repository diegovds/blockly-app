import Link from 'next/link'
import { Session } from '@/types'
import { Button } from './ui/button'
import NavSearch from './NavSearch'
import { Gamepad2 } from 'lucide-react'

type Props = { session: Session | null }

export default function Navbar({ session }: Props) {
  return (
    <header className="h-16 border-b bg-card sticky top-0 z-40">
      <div className="max-w-[1440px] mx-auto px-4 h-full flex items-center gap-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg shrink-0">
          <Gamepad2 className="w-6 h-6 text-primary" />
          <span className="hidden sm:inline">My BLOCKLY Maze</span>
        </Link>

        <div className="flex-1 max-w-sm">
          <NavSearch />
        </div>

        <nav className="flex items-center gap-2 ml-auto">
          <Button asChild variant="ghost" size="sm">
            <Link href="/about">Sobre</Link>
          </Button>

          {session ? (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard">Dashboard</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/mazes/create">Criar jogo</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link href="/logout">Sair</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Entrar</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">Cadastrar</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
