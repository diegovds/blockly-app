import { BlockChip } from '@/components/ui/block-chip'

const blocks = [
  { color: 'loops', label: 'repetir até chegar', indent: 0, delay: '0ms' },
  { color: 'events', label: 'se caminho à frente', indent: 1, delay: '150ms' },
  { color: 'funcs', label: 'mover para frente', indent: 2, delay: '300ms' },
  { color: 'events', label: 'senão', indent: 1, delay: '450ms' },
  { color: 'funcs', label: 'virar direita ➡', indent: 2, delay: '600ms' },
] as const

export default function Loading() {
  return (
    <div className="fixed inset-0 z-[100] flex min-h-dvh flex-col items-center justify-center bg-background px-6">
      <style>{`
        @keyframes block-in {
          from { opacity: 0; transform: translateX(-8px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        .block-chip-load {
          opacity: 0;
          animation: block-in 0.3s ease both;
        }
        .cursor-blink {
          animation: blink 0.9s step-end infinite;
        }
      `}</style>

      <div className="flex flex-col gap-1.5">
        {blocks.map(({ color, label, indent, delay }) => (
          <div
            key={delay}
            className="block-chip-load"
            style={{
              animationDelay: delay,
              paddingLeft: indent * 18,
            }}
          >
            <BlockChip color={color} size="lg">
              {label}
            </BlockChip>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-1.5">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink/35">
          carregando
        </span>
        <span className="cursor-blink font-mono text-[11px] text-ink/35">
          _
        </span>
      </div>
    </div>
  )
}
