'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function Logout() {
  const router = useRouter()

  useEffect(() => {
    fetch('/api/auth/logout', { method: 'POST' }).finally(() => {
      router.push('/login')
      router.refresh()
    })
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <p className="text-muted-foreground">Saindo...</p>
    </div>
  )
}
