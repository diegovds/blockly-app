'use client'

import { Icon } from '@/components/ui/icon'
import { BrandLogo } from '@/components/ui/logo-mark'
import { useLogout } from '@/hooks/use-logout'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import NavSearch from './NavSearch'

/**
 * Só o que a navbar mostra. Props de componente client vão no HTML da
 * página: a sessão inteira levaria o token e os jogos do usuário junto.
 */
export type NavUser = { name: string }

type Props = { user: NavUser | null }

export default function Navbar({ user }: Props) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [lastPathname, setLastPathname] = useState(pathname)

  // Qualquer navegação fecha o menu: logo, links da página, voltar do
  // navegador. Ajustado no render, sem efeito, como a doc do React sugere.
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])
  const active = getActive(pathname)
  const { logout, isPending } = useLogout()

  const items = user
    ? [
        { key: 'home', href: '/', label: 'Início' },
        { key: 'create', href: '/mazes/create', label: 'Criar jogo' },
        { key: 'dash', href: '/dashboard', label: 'Meus jogos' },
        { key: 'about', href: '/about', label: 'Sobre' },
      ]
    : [
        { key: 'home', href: '/', label: 'Início' },
        { key: 'login', href: '/login', label: 'Entrar' },
        { key: 'signup', href: '/register', label: 'Cadastrar' },
        { key: 'about', href: '/about', label: 'Sobre' },
      ]

  return (
    <>
      <header className="sticky top-0 z-40 h-[72px] bg-ink text-white">
        <div className="flex h-full items-center gap-3 px-4 md:gap-7 md:px-9">
          <BrandLogo dark className="shrink-0 text-[18px] md:text-[20px]" />

          {/* Busca completa a partir de lg; entre md e lg vira o ícone do menu */}
          <div className="ml-4 hidden max-w-[460px] flex-1 lg:block">
            <NavSearch />
          </div>

          {/* Desktop nav */}
          <nav className="ml-auto hidden items-center gap-1 md:flex">
            {/* Leva à página de busca, que tem campo próprio abaixo de lg */}
            <Link
              href="/search"
              aria-label="Buscar jogos"
              title="Buscar jogos"
              aria-current={pathname === '/search' ? 'page' : undefined}
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors lg:hidden ${
                pathname === '/search'
                  ? 'bg-blockly-events/10 text-blockly-events'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon name="search" />
            </Link>
            {items.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`rounded-lg px-2.5 py-2 text-sm font-medium transition lg:px-3.5 ${
                  active === item.key
                    ? 'bg-blockly-events/10 text-blockly-events'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            ))}
            {user && (
              <button
                disabled={isPending}
                onClick={logout}
                className="cursor-pointer rounded-lg px-2.5 py-2 text-sm font-medium text-white/75 transition hover:bg-white/10 hover:text-white lg:px-3.5"
              >
                Sair
              </button>
            )}
          </nav>

          {/* Desktop avatar */}
          {user && (
            <div className="hidden h-9 w-9 shrink-0 place-items-center rounded-full bg-blockly-funcs font-display text-xs font-semibold text-white md:grid">
              {user.name.slice(0, 2).toUpperCase()}
            </div>
          )}

          {/* Mobile: avatar + hamburger */}
          <div className="ml-auto flex items-center gap-2 md:hidden">
            {user && (
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blockly-funcs font-display text-xs font-semibold text-white">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
            )}
            <button
              aria-label={open ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-white/75 transition hover:bg-white/10 hover:text-white"
            >
              {open ? (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="3" y1="3" x2="15" y2="15" />
                  <line x1="15" y1="3" x2="3" y2="15" />
                </svg>
              ) : (
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="2" y1="5" x2="16" y2="5" />
                  <line x1="2" y1="9" x2="16" y2="9" />
                  <line x1="2" y1="13" x2="16" y2="13" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile dropdown: sempre montado para animar a entrada e a saída.
          Desce da navbar: o clip-path revela o painel de cima para baixo.
          Fechado fica invisível e inert (fora do foco e dos leitores de tela) */}
      <button
        type="button"
        aria-label="Fechar menu"
        tabIndex={-1}
        onClick={() => setOpen(false)}
        className={`fixed inset-0 top-[72px] z-40 cursor-default bg-ink/40 transition-[opacity,visibility] duration-200 ease-out motion-reduce:transition-none md:hidden ${
          open ? 'visible opacity-100' : 'invisible opacity-0'
        }`}
      />
      <div
        id="mobile-menu"
        inert={!open}
        className={`fixed top-[72px] z-40 border-b border-white/10 bg-ink px-4 py-3 transition-[clip-path,visibility] duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none md:hidden ${
          open
            ? 'visible [clip-path:inset(0_0_0_0)]'
            : 'invisible [clip-path:inset(0_0_100%_0)]'
        }`}
        style={{
          left: 'max(0px, calc((100vw - 1600px) / 2))',
          right: 'max(0px, calc((100vw - 1600px) / 2))',
        }}
      >
        {/* Search in mobile menu */}
        <div className="mb-3">
          {/* Na mesma página (/search?q=...) a rota não muda: fecha no envio */}
          <NavSearch onSearch={() => setOpen(false)} />
        </div>
        <nav className="flex flex-col gap-0.5">
          {items.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`rounded-lg px-4 py-3 text-sm font-medium transition ${
                active === item.key
                  ? 'bg-blockly-events/10 text-blockly-events'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          ))}
          {user && (
            <button
              disabled={isPending}
              onClick={() => {
                setOpen(false)
                logout()
              }}
              className="mt-1 cursor-pointer rounded-lg px-4 py-3 text-sm font-medium text-white/50 transition hover:bg-white/10 hover:text-white"
            >
              Sair
            </button>
          )}
        </nav>
      </div>
    </>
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
