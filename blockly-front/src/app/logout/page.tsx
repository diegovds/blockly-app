'use client'

import { useEffect } from 'react'

export default function Logout() {
  useEffect(() => {
    fetch('/api/auth/logout', { method: 'POST' }).finally(() => {
      window.location.href = '/login'
    })
  }, [])

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <p className="text-muted-foreground">Saindo...</p>
    </div>
  )
}
