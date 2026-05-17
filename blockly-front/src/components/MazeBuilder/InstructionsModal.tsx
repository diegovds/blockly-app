'use client'

const CopyIcon = () => (
  <svg width="11" height="11" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="4" width="8" height="8" rx="1.5" />
    <path d="M10 4V2.5A1.5 1.5 0 0 0 8.5 1H2.5A1.5 1.5 0 0 0 1 2.5v6A1.5 1.5 0 0 0 2.5 10H4" />
  </svg>
)

const TileFlow = () => (
  <div className="mt-1.5 flex flex-wrap items-center gap-1 pl-[68px]">
    {[
      { label: 'vazio', cls: 'border border-dashed border-ink/25 text-ink/35 bg-transparent' },
      { label: 'início', cls: 'bg-blockly-loops/15 text-blockly-loops border border-blockly-loops/30' },
      { label: 'caminho', cls: 'bg-[hsl(42,28%,76%)] text-ink/60 border border-[hsl(42,28%,65%)]' },
      { label: 'fim', cls: 'bg-blockly-events/15 text-blockly-events border border-blockly-events/30' },
    ].map(({ label, cls }, i, arr) => (
      <span key={label} className="flex items-center gap-1">
        <span className={`rounded-md px-1.5 py-0.5 font-mono text-[9px] font-semibold leading-none ${cls}`}>
          {label}
        </span>
        {i < arr.length - 1 && (
          <span className="text-[9px] text-ink/25">→</span>
        )}
      </span>
    ))}
    <span className="text-[9px] text-ink/25">→ vazio…</span>
  </div>
)

export default function InstructionsModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]" onClick={onClose} />

      <div
        className="relative w-full max-w-[460px] overflow-hidden rounded-2xl bg-surface shadow-[0_32px_64px_-12px_hsl(var(--ink)/0.28),0_0_0_1px_hsl(var(--border))]"
        style={{ animation: 'modal-in 0.22s cubic-bezier(0.34,1.4,0.64,1) both' }}
      >
        <div className="h-[3px] bg-blockly-motion" />

        <div className="p-6">
          <p className="mb-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-blockly-motion">// ajuda</p>
          <h2 className="font-display text-[22px] font-semibold leading-tight text-ink">Como usar o editor</h2>

          {/* Seção: Canvas */}
          <p className="mt-5 mb-2 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/30">canvas</p>
          <div className="space-y-0.5">
            <div>
              <div className="flex items-center gap-3">
                <Kbd>btn esq</Kbd>
                <span className="text-[13px] text-ink-2">avança o tile (ciclo)</span>
              </div>
              <TileFlow />
            </div>
            <div className="flex items-center gap-3 pt-1">
              <Kbd>btn dir</Kbd>
              <span className="text-[13px] text-ink-2">retrocede o tile</span>
            </div>
          </div>

          {/* Divider */}
          <div className="my-4 h-px bg-border" />

          {/* Seção: Níveis */}
          <p className="mb-2 font-mono text-[9px] uppercase tracking-[0.16em] text-ink/30">níveis</p>
          <div className="space-y-1.5">
            <Row kbd="+" desc="adiciona novo nível em branco" />
            <Row kbd={<CopyIcon />} desc="duplica o último nível" />
            <Row kbd="−" desc="remove o último nível" />
          </div>

          {/* Nota */}
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-blockly-motion/20 bg-blockly-motion/5 px-4 py-3">
            <span className="mt-px shrink-0 text-blockly-motion">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path fillRule="evenodd" clipRule="evenodd" d="M8 1a7 7 0 100 14A7 7 0 008 1ZM7 5v2.5h2V5H7Zm0 4v4h2V9H7Z"/>
              </svg>
            </span>
            <p className="text-[12px] leading-relaxed text-ink-2">
              Cada nível precisa de pelo menos um <strong className="text-ink">início</strong>, um <strong className="text-ink">caminho</strong> e um <strong className="text-ink">fim</strong> para ser válido ao salvar.
            </p>
          </div>

          <button
            onClick={onClose}
            className="mt-5 w-full rounded-xl bg-blockly-motion py-2.5 text-sm font-semibold text-white shadow-[0_2px_0_0_rgb(14_22_38_/_0.22),inset_0_-2px_0_rgb(0_0_0_/_0.15)] transition hover:-translate-y-0.5 active:translate-y-0"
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
    <kbd className="flex min-w-[56px] shrink-0 items-center justify-center rounded-lg border border-border bg-surface-2 px-2 py-1.5 font-mono text-[11px] font-semibold text-ink-2 shadow-[0_2px_0_hsl(var(--border))] select-none">
      {children}
    </kbd>
  )
}

function Row({ kbd, desc }: { kbd: React.ReactNode; desc: string }) {
  return (
    <div className="flex items-center gap-3">
      <Kbd>{kbd}</Kbd>
      <span className="text-[13px] text-ink-2">{desc}</span>
    </div>
  )
}
