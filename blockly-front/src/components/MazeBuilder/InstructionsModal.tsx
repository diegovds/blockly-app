'use client'

const CopyIcon = () => (
  <svg
    width="11"
    height="11"
    viewBox="0 0 14 14"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="4" y="4" width="8" height="8" rx="1.5" />
    <path d="M10 4V2.5A1.5 1.5 0 0 0 8.5 1H2.5A1.5 1.5 0 0 0 1 2.5v6A1.5 1.5 0 0 0 2.5 10H4" />
  </svg>
)

const TileFlow = () => (
  <div className="mt-1.5 flex flex-wrap items-center gap-1 pl-[68px]">
    {[
      {
        label: 'vazio',
        style: {
          border: '1px dashed rgba(255,255,255,0.2)',
          color: 'rgba(255,255,255,0.3)',
          background: 'transparent',
        },
      },
      {
        label: 'início',
        style: {
          background: 'hsl(var(--cat-loops) / 0.18)',
          color: 'hsl(var(--cat-loops))',
          border: '1px solid hsl(var(--cat-loops) / 0.35)',
        },
      },
      {
        label: 'caminho',
        style: {
          background: 'hsl(42,28%,40%)',
          color: 'rgba(255,255,255,0.7)',
          border: '1px solid hsl(42,28%,50%)',
        },
      },
      {
        label: 'fim',
        style: {
          background: 'hsl(var(--cat-events) / 0.18)',
          color: 'hsl(var(--cat-events))',
          border: '1px solid hsl(var(--cat-events) / 0.35)',
        },
      },
    ].map(({ label, style }, i, arr) => (
      <span key={label} className="flex items-center gap-1">
        <span
          className="rounded-md px-1.5 py-0.5 font-mono text-[9px] font-semibold leading-none"
          style={style}
        >
          {label}
        </span>
        {i < arr.length - 1 && (
          <span
            className="text-[9px]"
            style={{ color: 'rgba(255,255,255,0.2)' }}
          >
            →
          </span>
        )}
      </span>
    ))}
    <span className="text-[9px]" style={{ color: 'rgba(255,255,255,0.2)' }}>
      → vazio…
    </span>
  </div>
)

export default function InstructionsModal({
  onClose,
}: {
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 backdrop-blur-[2px]"
        style={{ background: 'rgba(10,17,32,0.72)' }}
        onClick={onClose}
      />

      <div
        className="relative w-full max-w-[460px] overflow-hidden rounded-2xl"
        style={{
          background: 'hsl(219,46%,11%)',
          border: '1px solid rgba(255,255,255,0.09)',
          boxShadow: '0 32px 64px -12px rgba(0,0,0,0.7)',
          animation: 'modal-in 0.22s cubic-bezier(0.34,1.4,0.64,1) both',
        }}
      >
        <div className="h-[3px] bg-blockly-motion" />

        <div className="p-6">
          <p className="mb-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-blockly-motion">
            // ajuda
          </p>
          <h2 className="font-display text-[22px] font-semibold leading-tight text-white">
            Como usar o editor
          </h2>

          {/* Canvas */}
          <p
            className="mb-2 mt-5 font-mono text-[9px] uppercase tracking-[0.16em]"
            style={{ color: 'rgba(255,255,255,0.25)' }}
          >
            canvas
          </p>
          <div className="space-y-0.5">
            <div>
              <div className="flex items-center gap-3">
                <Kbd>btn esq</Kbd>
                <span
                  className="text-[13px]"
                  style={{ color: 'rgba(255,255,255,0.65)' }}
                >
                  avança o tile (ciclo)
                </span>
              </div>
              <TileFlow />
            </div>
            <div className="flex items-center gap-3 pt-1">
              <Kbd>btn dir</Kbd>
              <span
                className="text-[13px]"
                style={{ color: 'rgba(255,255,255,0.65)' }}
              >
                retrocede o tile
              </span>
            </div>
          </div>

          <div
            className="my-4 h-px"
            style={{ background: 'rgba(255,255,255,0.08)' }}
          />

          {/* Níveis */}
          <p
            className="mb-2 font-mono text-[9px] uppercase tracking-[0.16em]"
            style={{ color: 'rgba(255,255,255,0.25)' }}
          >
            níveis
          </p>
          <div className="space-y-1.5">
            <Row kbd="+" desc="adiciona novo nível em branco" />
            <Row kbd={<CopyIcon />} desc="duplica o último nível" />
            <Row kbd="−" desc="remove o último nível" />
          </div>

          {/* Nota */}
          <div
            className="mt-5 flex items-start gap-3 rounded-xl px-4 py-3"
            style={{
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <span
              className="mt-px shrink-0"
              style={{ color: 'rgba(255,255,255,0.45)' }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M8 1a7 7 0 100 14A7 7 0 008 1ZM7 5v2.5h2V5H7Zm0 4v4h2V9H7Z"
                />
              </svg>
            </span>
            <p
              className="text-[12px] leading-relaxed"
              style={{ color: 'rgba(255,255,255,0.55)' }}
            >
              Cada nível precisa de pelo menos um{' '}
              <strong style={{ color: 'rgba(255,255,255,0.88)' }}>
                início
              </strong>
              , um{' '}
              <strong style={{ color: 'rgba(255,255,255,0.88)' }}>
                caminho
              </strong>{' '}
              e um{' '}
              <strong style={{ color: 'rgba(255,255,255,0.88)' }}>fim</strong>{' '}
              para ser válido ao salvar.
            </p>
          </div>

          <button
            onClick={onClose}
            className="mt-5 w-full rounded-xl py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 active:translate-y-0"
            style={{
              background: 'hsl(var(--cat-motion))',
              boxShadow:
                '0 2px 0 rgba(0,0,0,0.25), inset 0 -2px 0 rgba(0,0,0,0.18)',
            }}
          >
            Entendido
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

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd
      className="flex min-w-[56px] shrink-0 select-none items-center justify-center rounded-lg px-2 py-1.5 font-mono text-[11px] font-semibold"
      style={{
        background: 'rgba(255,255,255,0.07)',
        border: '1px solid rgba(255,255,255,0.12)',
        color: 'rgba(255,255,255,0.7)',
        boxShadow: '0 2px 0 rgba(0,0,0,0.3)',
      }}
    >
      {children}
    </kbd>
  )
}

function Row({ kbd, desc }: { kbd: React.ReactNode; desc: string }) {
  return (
    <div className="flex items-center gap-3">
      <Kbd>{kbd}</Kbd>
      <span className="text-[13px]" style={{ color: 'rgba(255,255,255,0.65)' }}>
        {desc}
      </span>
    </div>
  )
}
