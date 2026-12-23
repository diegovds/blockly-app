'use client'

import { Icon, type IconName } from '@/components/ui/icon'
import { cn } from '@/lib/utils'

export const MAX_LEVELS = 10

type Props = {
  count: number
  current: number
  errorIndexes: number[]
  saving: boolean
  hasImage: boolean
  onSelect: (index: number) => void
  onAdd: () => void
  onCopy: () => void
  onRemove: () => void
}

/** Seção "Níveis" do editor: seleção do nível e ações sobre a lista */
export default function LevelPanel({
  count,
  current,
  errorIndexes,
  saving,
  hasImage,
  onSelect,
  onAdd,
  onCopy,
  onRemove,
}: Props) {
  const full = count >= MAX_LEVELS

  return (
    <section aria-labelledby="levels-title" className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h2 id="levels-title" className="text-sm font-medium text-white/90">
          Níveis
        </h2>
        {hasImage && (
          <span className="font-mono text-xs text-white/45 tabular-nums">
            {count} de {MAX_LEVELS}
          </span>
        )}
      </div>

      {hasImage ? (
        <ol className="flex flex-wrap gap-2">
          {Array.from({ length: count }, (_, i) => {
            const active = current === i
            const error = errorIndexes.includes(i + 1)
            return (
              <li key={i}>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => onSelect(i)}
                  aria-label={`Nível ${i + 1}${error ? ', com erro' : ''}`}
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full border font-mono text-xs font-medium tabular-nums transition-colors disabled:opacity-40',
                    active
                      ? 'border-blockly-events bg-blockly-events text-ink'
                      : error
                        ? 'border-blockly-danger/60 bg-blockly-danger/20 text-blockly-danger'
                        : 'border-white/15 text-white/60 hover:border-white/30 hover:text-white/90',
                  )}
                >
                  {i + 1}
                </button>
              </li>
            )
          })}
        </ol>
      ) : (
        <p className="text-xs leading-relaxed text-white/45">
          Escolha uma imagem de fundo para criar o primeiro nível.
        </p>
      )}

      <div className="grid grid-cols-3 gap-2">
        <LevelAction
          icon="plus"
          label="Novo"
          title="Adicionar um nível em branco"
          disabled={saving || !hasImage || full}
          onClick={onAdd}
        />
        <LevelAction
          icon="copy"
          label="Duplicar"
          title="Duplicar o último nível"
          disabled={saving || !hasImage || full}
          onClick={onCopy}
        />
        <LevelAction
          icon="minus"
          label="Remover"
          title="Remover o último nível"
          disabled={saving || !hasImage || count <= 1}
          onClick={onRemove}
          danger
        />
      </div>
      {hasImage && (
        <p className="text-xs text-white/45">
          {full
            ? 'Você chegou ao limite de 10 níveis.'
            : 'Duplicar e remover usam o último nível.'}
        </p>
      )}
    </section>
  )
}

function LevelAction({
  icon,
  label,
  title,
  disabled,
  onClick,
  danger = false,
}: {
  icon: IconName
  label: string
  title: string
  disabled: boolean
  onClick: () => void
  danger?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      title={title}
      aria-label={title}
      className={cn(
        'flex h-9 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-2 text-xs font-medium text-white/60 transition-colors disabled:pointer-events-none disabled:opacity-40',
        danger
          ? 'hover:border-blockly-danger/60 hover:bg-blockly-danger/10 hover:text-blockly-danger'
          : 'hover:border-white/30 hover:bg-white/5 hover:text-white/90',
      )}
    >
      <Icon name={icon} size={16} />
      {label}
    </button>
  )
}
