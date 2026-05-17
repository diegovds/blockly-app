'use client'

type Props = { onClose: () => void; onConfirm: () => void }

export default function RemoveLevelModal({ onClose, onConfirm }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={onClose} />

      <div
        className="relative w-full max-w-sm overflow-hidden rounded-2xl bg-surface shadow-[0_32px_64px_-12px_hsl(var(--ink)/0.28),0_0_0_1px_hsl(var(--border))]"
        style={{ animation: 'modal-in 0.2s cubic-bezier(0.34,1.4,0.64,1) both' }}
      >
        {/* Accent strip */}
        <div className="h-[3px] bg-blockly-danger" />

        <div className="p-6">
          {/* Icon */}
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full border border-blockly-danger/20 bg-blockly-danger/8">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-blockly-danger">
              <path d="M8.5 3h3l-.5 9h-2L8.5 3Z" fill="currentColor" />
              <circle cx="10" cy="15.5" r="1.5" fill="currentColor" />
            </svg>
          </div>

          <p className="mb-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-blockly-danger">// atenção</p>
          <h2 className="font-display text-xl font-semibold text-ink">Remover nível</h2>
          <p className="mt-2 text-sm text-ink-3">
            Tem certeza que deseja remover o último nível? Esta ação não pode ser desfeita.
          </p>

          <div className="mt-6 flex gap-2.5">
            <button
              onClick={onClose}
              className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium text-ink-2 transition hover:bg-surface-2"
            >
              Cancelar
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 rounded-xl bg-blockly-danger py-2.5 text-sm font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.22),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition hover:-translate-y-0.5 active:translate-y-0"
            >
              Remover
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.9) translateY(10px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  )
}
