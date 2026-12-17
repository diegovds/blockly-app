import { SolutionBlocks } from '@/components/ExampleLevel/SolutionBlocks'

// Fica abaixo da navbar (não a cobre): o chrome continua visível enquanto a
// rota carrega. Os blocos são os mesmos do jogo, no estilo do Blockly:
// primeiro se encaixam um a um (data-step), depois um contorno passa pelos
// blocos de movimento em ordem (data-exec), como o Blockly destaca o bloco
// que está rodando.
export default function Loading() {
  return (
    <div
      role="status"
      className="flex min-h-[calc(100dvh-72px)] flex-col items-center justify-center bg-background px-6"
    >
      <style>{`
        @keyframes block-snap {
          from { opacity: 0; transform: translate(-12px, -4px); }
          to   { opacity: 1; transform: translate(0, 0); }
        }
        @keyframes block-exec {
          0%, 4%    { outline-color: transparent; }
          8%, 30%   { outline-color: hsl(var(--cat-events)); }
          34%, 100% { outline-color: transparent; }
        }
        .loading-blocks [data-step] {
          animation: block-snap 0.25s cubic-bezier(0.2, 0, 0, 1) both;
          animation-delay: calc(var(--step) * 120ms);
        }
        .loading-blocks [data-exec] {
          outline: 2px solid transparent;
          outline-offset: 2px;
          animation:
            block-snap 0.25s cubic-bezier(0.2, 0, 0, 1) both,
            block-exec 1.8s linear infinite;
          animation-delay:
            calc(var(--step) * 120ms),
            calc(1s + var(--exec) * 600ms);
        }
        @media (prefers-reduced-motion: reduce) {
          .loading-blocks [data-step],
          .loading-blocks [data-exec] { animation: none; }
        }
      `}</style>

      <div className="loading-blocks" aria-hidden>
        <SolutionBlocks />
      </div>

      <p className="mt-8 font-mono text-xs text-ink-3">Carregando…</p>
    </div>
  )
}
