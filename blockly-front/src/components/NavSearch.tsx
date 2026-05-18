'use client'

import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { Icon } from '@/components/ui/icon'

export default function NavSearch() {
  const router = useRouter()
  const [q, setQ] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <Icon
        name="search"
        className="absolute left-3 top-1/2 -translate-y-1/2 text-white/65"
        size={16}
      />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar por nome ou código..."
        className="h-10 w-full rounded-[10px] border border-white/10 bg-white/10 px-10 text-sm text-white outline-none transition placeholder:text-white/55 focus:border-white/25 focus:bg-white/15"
      />
      <kbd className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] text-white/65 lg:block">
        ⌘K
      </kbd>
    </form>
  )
}
