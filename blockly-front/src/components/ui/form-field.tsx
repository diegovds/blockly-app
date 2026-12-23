import { cn } from '@/lib/utils'
import { useId, type ComponentProps, type ReactNode } from 'react'

type Props = ComponentProps<'input'> & {
  label: string
  error?: string
  /** Texto de ajuda abaixo do campo, trocado pelo erro quando houver */
  hint?: ReactNode
}

/** Campo de formulário com rótulo, ajuda e erro ligados ao input */
export function FormField({ label, error, hint, className, ...input }: Props) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error ?? hint

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink-2">
        {label}
      </label>
      <input
        suppressHydrationWarning
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className="h-11 w-full rounded-lg border border-ink/15 bg-surface px-3.5 text-base text-ink outline-hidden transition-[border-color,box-shadow] placeholder:text-ink-3 hover:border-ink/25 focus-visible:border-blockly-motion/60 focus-visible:ring-4 focus-visible:ring-blockly-motion/10 aria-invalid:border-blockly-danger sm:text-sm"
        {...input}
      />
      {message && (
        <p
          id={messageId}
          className={cn(
            'text-xs',
            error ? 'text-blockly-danger' : 'text-ink-3',
          )}
        >
          {message}
        </p>
      )}
    </div>
  )
}
