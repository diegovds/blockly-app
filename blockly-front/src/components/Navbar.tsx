import { Session } from '@/types'
import Link from 'next/link'
import NavSearch from './NavSearch'

type Props = { session: Session | null }

export default function Navbar({ session }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="max-w-[1440px] mx-auto px-6 h-14 flex items-center gap-6">

        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="relative w-7 h-7">
            <svg viewBox="0 0 28 28" fill="none" className="w-7 h-7">
              <rect x="1" y="1" width="8" height="8" rx="1" fill="hsl(142 76% 42%)" />
              <rect x="1" y="11" width="8" height="8" rx="1" fill="hsl(142 76% 42% / 0.3)" />
              <rect x="1" y="21" width="8" height="8" rx="1" fill="hsl(142 76% 42% / 0.15)" />
              <rect x="11" y="1" width="8" height="8" rx="1" fill="hsl(142 76% 42% / 0.15)" />
              <rect x="11" y="11" width="8" height="8" rx="1" fill="hsl(142 76% 42%)" />
              <rect x="11" y="21" width="8" height="8" rx="1" fill="hsl(142 76% 42% / 0.3)" />
              <rect x="21" y="1" width="8" height="8" rx="1" fill="hsl(142 76% 42% / 0.3)" />
              <rect x="21" y="11" width="8" height="8" rx="1" fill="hsl(142 76% 42% / 0.15)" />
              <rect x="21" y="21" width="8" height="8" rx="1" fill="hsl(142 76% 42%)" />
            </svg>
          </div>
          <span className="font-display font-bold text-base tracking-tight">
            <span className="text-foreground/70 font-light mr-1">MY</span>
            <span className="text-primary">BLOCKLY</span>
            <span className="text-foreground/70 font-light ml-1">MAZE</span>
          </span>
        </Link>

        {/* Search */}
        <div className="flex-1 max-w-xs">
          <NavSearch />
        </div>

        {/* Nav */}
        <nav className="flex items-center gap-1 ml-auto">
          <Link href="/about" className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded">
            Sobre
          </Link>

          {session ? (
            <>
              <Link href="/dashboard" className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded">
                Dashboard
              </Link>
              <Link
                href="/mazes/create"
                className="glow-btn ml-2 inline-flex items-center gap-1.5 rounded border border-primary/50 bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary hover:bg-primary/20 transition-colors"
              >
                <span className="text-xs">▣</span> Criar jogo
              </Link>
              <Link href="/logout" className="ml-1 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded">
                Sair
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded">
                Entrar
              </Link>
              <Link
                href="/register"
                className="glow-btn ml-2 inline-flex items-center rounded border border-primary/50 bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary hover:bg-primary/20 transition-colors"
              >
                Cadastrar
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
