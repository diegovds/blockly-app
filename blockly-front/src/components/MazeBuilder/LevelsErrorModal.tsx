'use client'

type Props = {
  indexes: number[]
  onClose: () => void
  onGoTo: (level: number) => void
}

export default function LevelsErrorModal({ indexes, onClose, onGoTo }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 backdrop-blur-[2px]"
        style={{ background: 'rgba(10,17,32,0.72)' }}
        onClick={onClose}
      />

      <div
        className="relative w-full max-w-sm overflow-hidden rounded-2xl"
        style={{
          background: 'hsl(219,46%,11%)',
          border: '1px solid rgba(255,255,255,0.09)',
          boxShadow: '0 32px 64px -12px rgba(0,0,0,0.7)',
          animation: 'modal-in 0.22s cubic-bezier(0.34,1.4,0.64,1) both',
        }}
      >
        <div className="h-[3px] bg-blockly-vars" />

        <div className="p-6">
          <div
            className="mb-4 flex h-11 w-11 items-center justify-center rounded-full"
            style={{
              background: 'rgba(230,126,34,0.12)',
              border: '1px solid rgba(230,126,34,0.2)',
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              className="text-blockly-vars"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M10 2a8 8 0 100 16A8 8 0 0010 2ZM9 6v5h2V6H9Zm0 7v2h2v-2H9Z"
                fill="currentColor"
              />
            </svg>
          </div>

          <p className="mb-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-blockly-vars">
            // incompleto
          </p>
          <h2 className="font-display text-xl font-semibold text-white">
            Níveis com erro
          </h2>
          <p
            className="mt-2 text-sm"
            style={{ color: 'rgba(255,255,255,0.45)' }}
          >
            Os níveis abaixo estão incompletos — falta início e/ou fim. Clique
            para ir direto ao nível.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {indexes.map((i) => (
              <button
                key={i}
                onClick={() => onGoTo(i)}
                className="flex h-8 w-8 items-center justify-center rounded-lg font-mono text-xs font-semibold text-blockly-vars transition"
                style={{
                  background: 'rgba(230,126,34,0.12)',
                  border: '1px solid rgba(230,126,34,0.25)',
                }}
              >
                {i}
              </button>
            ))}
          </div>

          <button
            onClick={onClose}
            className="mt-5 w-full rounded-xl py-2.5 text-sm font-medium transition"
            style={{
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.5)',
            }}
          >
            Fechar
          </button>
        </div>
      </div>

      <style>{`
        @keyframes modal-in {
          from { opacity: 0; transform: scale(0.88) translateY(12px); }
          to   { opacity: 1; transform: scale(1)    translateY(0);    }
        }
      `}</style>
    </div>
  )
}
