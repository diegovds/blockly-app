'use client'

import { AppModal, AppModalTitle } from '@/components/ui/AppModal'

type Props = { onClose: () => void; onConfirm: () => void }

export default function RemoveLevelModal({ onClose, onConfirm }: Props) {
  return (
    <AppModal
      open
      onClose={onClose}
      labelledBy="remove-level-title"
      contentClassName="max-w-sm"
      contentStyle={{
        background: 'hsl(219,46%,11%)',
        border: '1px solid rgba(255,255,255,0.09)',
      }}
    >
      <div className="h-[3px] bg-blockly-danger" />

      <div className="p-6">
        <div
          className="mb-4 flex h-11 w-11 items-center justify-center rounded-full"
          style={{
            background: 'rgba(220,38,38,0.12)',
            border: '1px solid rgba(220,38,38,0.2)',
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            style={{ color: 'hsl(var(--cat-danger))' }}
          >
            <path d="M8.5 3h3l-.5 9h-2L8.5 3Z" fill="currentColor" />
            <circle cx="10" cy="15.5" r="1.5" fill="currentColor" />
          </svg>
        </div>

        <p className="mb-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-blockly-danger">
          // atenção
        </p>
        <AppModalTitle
          id="remove-level-title"
          className="font-display text-xl font-semibold text-white"
        >
          Remover nível
        </AppModalTitle>
        <p className="mt-2 text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>
          Tem certeza que deseja remover o último nível? Esta ação não pode ser
          desfeita.
        </p>

        <div className="mt-6 flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl py-2.5 text-sm font-medium transition"
            style={{
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.5)',
            }}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 active:translate-y-0"
            style={{
              background: 'hsl(var(--cat-danger))',
              boxShadow:
                '0 2px 0 rgba(0,0,0,0.25), inset 0 -2px 0 rgba(0,0,0,0.18)',
            }}
          >
            Remover
          </button>
        </div>
      </div>
    </AppModal>
  )
}
