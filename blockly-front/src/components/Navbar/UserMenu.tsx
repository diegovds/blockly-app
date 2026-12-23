'use client'

import { Icon } from '@/components/ui/icon'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Avatar } from './Avatar'

type Props = {
  name: string | null
  pending: boolean
  onLogout: () => void
}

/** Avatar que abre o menu da conta: o nome da pessoa e "Sair" */
export function UserMenu({ name, pending, onLogout }: Props) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [lastPathname, setLastPathname] = useState(pathname)
  const ref = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // Navegar fecha o menu, como no menu do celular
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setOpen(false)
  }

  // Clique fora ou Esc fecham; o Esc devolve o foco ao avatar
  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={name ? `Conta de ${name}` : 'Sua conta'}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="user-menu"
        onClick={() => setOpen((o) => !o)}
        className="block rounded-full outline-none transition-[box-shadow] hover:ring-2 hover:ring-white/20 focus-visible:ring-2 focus-visible:ring-white/60"
      >
        <Avatar name={name} />
      </button>

      <div
        id="user-menu"
        role="menu"
        inert={!open}
        className={`absolute right-0 top-full mt-2 w-56 origin-top-right rounded-xl border border-white/10 bg-ink p-1 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.6)] transition-[opacity,transform,visibility] duration-150 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none ${
          open
            ? 'visible translate-y-0 opacity-100'
            : 'invisible -translate-y-1 opacity-0'
        }`}
      >
        <p className="truncate px-3 pb-2 pt-2.5 text-sm font-medium text-white">
          {name ?? 'Sua conta'}
        </p>
        <div className="mx-1 my-1 h-px bg-white/10" />
        <button
          type="button"
          role="menuitem"
          disabled={pending}
          onClick={() => {
            setOpen(false)
            onLogout()
          }}
          className="flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
        >
          <Icon name="logout" className="h-4 w-4" />
          Sair
        </button>
      </div>
    </div>
  )
}
