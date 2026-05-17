'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BrandLogo } from '@/components/ui/logo-mark'
import { Session } from '@/types'
import NavSearch from './NavSearch'

type Props = { session: Session | null }

export default function Navbar({ session }: Props) {
  const pathname = usePathname()
  const active = getActive(pathname)
  const items = session
    ? [
        { key: 'home', href: '/', label: 'Inicio' },
        { key: 'create', href: '/mazes/create', label: 'Criar jogo' },
        { key: 'dash', href: '/dashboard', label: 'Meus jogos' },
        { key: 'about', href: '/about', label: 'Sobre' },
      ]
    : [
        { key: 'home', href: '/', label: 'Inicio' },
        { key: 'login', href: '/login', label: 'Entrar' },
        { key: 'signup', href: '/register', label: 'Cadastrar' },
        { key: 'about', href: '/about', label: 'Sobre' },
      ]

  return (
    <header className="sticky top-0 z-40 h-[72px] bg-ink text-white">
      <div className="flex h-full items-center gap-7 px-9">
        <BrandLogo dark className="shrink-0 text-[20px]" />

        <div className="ml-4 hidden max-w-[460px] flex-1 md:block">
          <NavSearch />
        </div>

        <nav className="ml-auto flex items-center gap-1">
          {items.map((item) => {
            const isActive = active === item.key

            return (
              <Link
                key={item.key}
                href={item.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-blockly-events/10 text-blockly-events'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        {session && (
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blockly-funcs to-blockly-motion font-display text-xs font-bold text-white">
            {session.user.name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>
    </header>
  )
}

function getActive(pathname: string) {
  if (pathname === '/') return 'home'
  if (pathname.startsWith('/mazes/create')) return 'create'
  if (pathname.startsWith('/dashboard')) return 'dash'
  if (pathname.startsWith('/about')) return 'about'
  if (pathname.startsWith('/login')) return 'login'
  if (pathname.startsWith('/register')) return 'signup'
  return ''
}
