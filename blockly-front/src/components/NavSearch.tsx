'use client'

import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { Search } from 'lucide-react'

export default function NavSearch() {
  const router = useRouter()
  const [q, setQ] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <form onSubmit={handleSubmit} className="relative">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="buscar labirintos..."
        className="w-full input-field pl-9 py-1.5 text-sm font-mono"
      />
    </form>
  )
}
