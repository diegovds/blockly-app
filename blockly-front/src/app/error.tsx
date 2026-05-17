'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error(error) }, [error])

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] gap-4 text-center">
      <h1 className="text-8xl font-bold text-muted-foreground">500</h1>
      <p className="text-xl text-muted-foreground">Algo deu errado</p>
      <Button onClick={reset}>Tentar novamente</Button>
    </div>
  )
}
