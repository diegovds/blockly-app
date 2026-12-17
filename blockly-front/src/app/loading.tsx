import { BlockChip } from '@/components/ui/block-chip'

const blocks = [
  { color: 'loops', label: 'repetir até chegar', indent: 0, delay: '0ms' },
  { color: 'events', label: 'se caminho à frente', indent: 1, delay: '120ms' },
  { color: 'funcs', label: 'mover para frente', indent: 2, delay: '240ms' },
  { color: 'events', label: 'senão', indent: 1, delay: '360ms' },
  { color: 'funcs', label: 'virar direita ➡', indent: 2, delay: '480ms' },
] as const

// Fica abaixo da navbar (não a cobre): o chrome continua visível enquanto a
// rota carrega.
export default function Loading() {
  return (
    <div
      role="status"
      className="flex min-h-[calc(100dvh-72px)] flex-col items-center justify-center bg-background px-6"
    >
      <style>{`
        @keyframes block-in {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        .block-chip-load {
          animation: block-in 0.3s cubic-bezier(0.2, 0, 0, 1) both;
        }
        @media (prefers-reduced-motion: reduce) {
          .block-chip-load { animation: none; }
        }
      `}</style>

      <div className="flex flex-col gap-1.5" aria-hidden>
        {blocks.map(({ color, label, indent, delay }) => (
          <div
            key={delay}
            className="block-chip-load"
            style={{ animationDelay: delay, paddingLeft: indent * 18 }}
          >
            <BlockChip color={color} size="lg">
              {label}
            </BlockChip>
          </div>
        ))}
      </div>

      <p className="mt-8 font-mono text-xs text-ink-3">Carregando…</p>
    </div>
  )
}
