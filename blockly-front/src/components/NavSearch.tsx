'use client'

import { useRouter } from 'next/navigation'
import { FormEvent, useState } from 'react'
import { Input } from './ui/input'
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
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar jogos..."
        className="pl-9"
      />
    </form>
  )
}
