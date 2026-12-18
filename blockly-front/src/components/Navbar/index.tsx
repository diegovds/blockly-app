'use client'

import { Icon } from '@/components/ui/icon'
import { BrandLogo } from '@/components/ui/logo-mark'
import { useLogout } from '@/hooks/use-logout'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Avatar } from './Avatar'
import NavSearch from './NavSearch'
import { UserMenu } from './UserMenu'

/**
 * Só o que a navbar mostra. Props de componente client vão no HTML da
 * página: a sessão inteira levaria o token e os jogos do usuário junto.
 */
export type NavUser = { name: string }

type Props = { user: NavUser | null }

type ActiveKey = 'home' | 'create' | 'dash' | 'about' | 'login' | 'signup' | ''

// Links: destinos, com o amarelo de seleção do Blockly na página atual
const linkClass = (active: boolean) =>
  cn(
    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    active
      ? 'bg-blockly-events/10 text-blockly-events'
      : 'text-white/75 hover:bg-white/10 hover:text-white',
  )

// O único botão da navbar: Criar jogo (logado) ou Cadastrar (deslogado)
const primaryClass =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-blockly-loops-on-ink text-sm font-medium text-white transition-[filter] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/60'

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

  const links = user
    ? [
        { key: 'home', href: '/', label: 'Início' },
        { key: 'dash', href: '/dashboard', label: 'Meus jogos' },
        { key: 'about', href: '/about', label: 'Sobre' },
      ]
    : [
        { key: 'home', href: '/', label: 'Início' },
        { key: 'about', href: '/about', label: 'Sobre' },
      ]

  const primary = user
    ? { key: 'create', href: '/mazes/create', label: 'Criar jogo' }
    : { key: 'signup', href: '/register', label: 'Cadastrar' }

  return (
    <>
      {/* Fio claro embaixo (inset, sem mudar os 72px): separa a navbar das
          páginas escuras, como jogar e detalhes, que têm a mesma cor */}
      <header className="sticky top-0 z-40 h-[72px] bg-ink text-white shadow-[inset_0_-1px_0_rgb(255_255_255_/_0.08)]">
        <div className="flex h-full items-center gap-3 px-4 md:gap-6 md:px-9">
          <BrandLogo dark className="shrink-0 text-[18px] md:text-[20px]" />

          {/* Busca completa a partir de lg; entre md e lg vira um ícone */}
          <div className="ml-4 hidden max-w-[460px] flex-1 lg:block">
            <NavSearch />
          </div>

          {/* Desktop: links, depois as ações (separadas dos destinos) */}
          <div className="ml-auto hidden items-center gap-4 md:flex">
            <nav className="flex items-center gap-1">
              {/* Leva à página de busca, que tem campo próprio abaixo de lg */}
              <Link
                href="/search"
                aria-label="Buscar jogos"
                title="Buscar jogos"
                aria-current={pathname === '/search' ? 'page' : undefined}
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-lg transition-colors lg:hidden',
                  pathname === '/search'
                    ? 'bg-blockly-events/10 text-blockly-events'
                    : 'text-white/75 hover:bg-white/10 hover:text-white',
                )}
              >
                <Icon name="search" />
              </Link>
              {links.map((link) => (
                <Link
                  key={link.key}
                  href={link.href}
                  aria-current={active === link.key ? 'page' : undefined}
                  className={linkClass(active === link.key)}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              {!user && (
                <Link
                  href="/login"
                  aria-current={active === 'login' ? 'page' : undefined}
                  className={cn(
                    'rounded-lg px-2 py-2 text-sm font-medium transition-colors',
                    active === 'login'
                      ? 'text-blockly-events'
                      : 'text-white/75 hover:text-white',
                  )}
                >
                  Entrar
                </Link>
              )}
              <Link
                href={primary.href}
                aria-current={active === primary.key ? 'page' : undefined}
                className={cn(primaryClass, 'h-9 px-3.5')}
              >
                {user && <Icon name="plus" className="h-4 w-4" />}
                {primary.label}
              </Link>
              {user && (
                <UserMenu
                  name={user.name}
                  pending={isPending}
                  onLogout={logout}
                />
              )}
            </div>
          </div>

          {/* Celular: só o botão do menu; conta e ações ficam dentro dele */}
          <button
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
            className="ml-auto flex h-9 w-9 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white md:hidden"
          >
            <Icon name={open ? 'x' : 'menu'} size={20} />
          </button>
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
        className={`fixed top-[72px] z-40 border-b border-white/10 bg-ink px-4 pb-4 pt-3 transition-[clip-path,visibility] duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none md:hidden ${
          open
            ? 'visible [clip-path:inset(0_0_0_0)]'
            : 'invisible [clip-path:inset(0_0_100%_0)]'
        }`}
        style={{
          left: 'max(0px, calc((100vw - 1600px) / 2))',
          right: 'max(0px, calc((100vw - 1600px) / 2))',
        }}
      >
        {/* Na mesma página (/search?q=...) a rota não muda: fecha no envio */}
        <NavSearch onSearch={() => setOpen(false)} />

        <nav className="mt-3 flex flex-col gap-0.5">
          {links.map((link) => (
            <Link
              key={link.key}
              href={link.href}
              onClick={() => setOpen(false)}
              aria-current={active === link.key ? 'page' : undefined}
              className={cn(linkClass(active === link.key), 'px-4 py-3')}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-3 border-t border-white/10 pt-4">
          {user ? (
            <div className="flex flex-col gap-3">
              <Link
                href={primary.href}
                onClick={() => setOpen(false)}
                aria-current={active === primary.key ? 'page' : undefined}
                className={cn(primaryClass, 'h-11')}
              >
                <Icon name="plus" className="h-4 w-4" />
                {primary.label}
              </Link>
              <div className="flex items-center gap-3 px-1">
                <Avatar name={user.name} className="h-8 w-8" />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-white">
                  {user.name}
                </span>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    setOpen(false)
                    logout()
                  }}
                  className="flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
                >
                  <Icon name="logout" className="h-4 w-4" />
                  Sair
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                aria-current={active === 'login' ? 'page' : undefined}
                className="inline-flex h-11 items-center justify-center rounded-lg border border-white/15 text-sm font-medium text-white/90 transition-colors hover:bg-white/5"
              >
                Entrar
              </Link>
              <Link
                href={primary.href}
                onClick={() => setOpen(false)}
                aria-current={active === primary.key ? 'page' : undefined}
                className={cn(primaryClass, 'h-11')}
              >
                {primary.label}
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function getActive(pathname: string): ActiveKey {
  if (pathname === '/') return 'home'
  if (pathname.startsWith('/mazes/create')) return 'create'
  if (pathname.startsWith('/dashboard')) return 'dash'
  if (pathname.startsWith('/about')) return 'about'
  if (pathname.startsWith('/login')) return 'login'
  if (pathname.startsWith('/register')) return 'signup'
  return ''
}
