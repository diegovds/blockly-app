'use client'

import {
  type CSSProperties,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '@/lib/utils'

type AppModalProps = {
  open: boolean
  onClose: () => void
  children: ReactNode
  className?: string
  contentClassName?: string
  contentStyle?: CSSProperties
  labelledBy?: string
  closeOnOverlayClick?: boolean
}

export function AppModal({
  open,
  onClose,
  children,
  className,
  contentClassName,
  contentStyle,
  labelledBy,
  closeOnOverlayClick = true,
}: AppModalProps) {
  const [mounted, setMounted] = useState(false)
  const fallbackTitleId = useId()
  const titleId = labelledBy ?? fallbackTitleId

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!open) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, open])

  if (!mounted || !open) return null

  return createPortal(
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center p-4',
        className,
      )}
      role="presentation"
    >
      <button
        type="button"
        aria-label="Fechar modal"
        className="absolute inset-0 cursor-default backdrop-blur-[2px]"
        style={{ background: 'rgba(10,17,32,0.72)' }}
        onClick={closeOnOverlayClick ? onClose : undefined}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={cn(
          'relative max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-2xl bg-card shadow-[0_32px_64px_-12px_rgba(0,0,0,0.7)] outline-hidden',
          contentClassName,
        )}
        style={{
          animation: 'app-modal-in 0.22s cubic-bezier(0.2,0,0,1) both',
          ...contentStyle,
        }}
      >
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function AppModalTitle({
  id,
  className,
  children,
}: {
  id: string
  className?: string
  children: ReactNode
}) {
  return (
    <h2 id={id} className={className}>
      {children}
    </h2>
  )
}
