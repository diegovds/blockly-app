import {
  type ExecKey,
  SolutionBlocks,
} from '@/components/ExampleLevel/SolutionBlocks'

// Loading da Sobre. Não fica na raiz (app/loading.tsx) porque ali vira o
// boundary mais externo: no acesso direto a qualquer rota, o HTML chegava com
// ele em vez do skeleton da própria rota. Só aparece depois de 200 ms.
// Os blocos são os do jogo: primeiro se encaixam um a um (data-step), depois
// o destaque percorre a solução na ordem em que o jogo roda, com as
// verificações (repetir, se) mais curtas que os movimentos.

const DELAY = 200
const SNAP = 250
const SNAP_STAGGER = 120
const CHECK = 200
const ACTION = 420
// Depois do último encaixe (step 5)
const EXEC_START = DELAY + 5 * SNAP_STAGGER + SNAP + 100

// Anda duas vezes e vira para a direita, depois para a esquerda
const SEQUENCE: ExecKey[] = [
  'loop', 'if', 'move',
  'loop', 'if', 'if2', 'right',
  'loop', 'if', 'move',
  'loop', 'if', 'if2', 'left',
] // prettier-ignore

const ACTIONS = new Set<ExecKey>(['move', 'right', 'left'])
const INSET = 'inset 0 -2px 0 rgb(0 0 0 / 0.18)'

function execCss() {
  const durations = SEQUENCE.map((key) => (ACTIONS.has(key) ? ACTION : CHECK))
  const total = durations.reduce((a, b) => a + b, 0)
  const keys = [...new Set(SEQUENCE)]
  let t = 0
  const frames = new Map<ExecKey, string[]>(keys.map((k) => [k, []]))
  SEQUENCE.forEach((key, i) => {
    const start = ((t / total) * 100).toFixed(2)
    t += durations[i]
    const end = ((t / total) * 100).toFixed(2)
    frames.get(key)!.push(`${start}% { ${on(key)} }`, `${end}% { ${off(key)} }`)
  })

  return keys
    .map((key) => {
      // Os blocos simples se encaixam e rodam; no bloco em C, o cabeçalho só
      // roda (quem se encaixa é o bloco inteiro)
      const snap = ACTIONS.has(key)
        ? `block-snap ${SNAP}ms var(--ease) calc(${DELAY}ms + var(--step) * ${SNAP_STAGGER}ms) both, `
        : ''
      return `
        @keyframes exec-${key} {
          0% { ${off(key)} }
          ${frames.get(key)!.join('\n')}
        }
        .loading-blocks [data-exec='${key}'] {
          animation: ${snap}exec-${key} ${total}ms step-end ${EXEC_START}ms infinite;
        }`
    })
    .join('\n')
}

// Amarelo da seleção do Blockly com um anel escuro por fora, para destacar
// no fundo creme. Os blocos simples mantêm a sombra interna da base.
function off(key: ExecKey) {
  return `outline-color: transparent; box-shadow: ${ACTIONS.has(key) ? INSET : 'none'};`
}
function on(key: ExecKey) {
  const ring = '0 0 0 3px hsl(var(--ink))'
  return `outline-color: hsl(var(--cat-events)); box-shadow: ${ACTIONS.has(key) ? `${INSET}, ` : ''}${ring};`
}

export default function Loading() {
  return (
    <div
      role="status"
      className="loading-root flex flex-1 flex-col items-center justify-center bg-background px-4 sm:px-6"
    >
      <style>{`
        .loading-root {
          --ease: cubic-bezier(0.2, 0, 0, 1);
          animation: loading-in 200ms var(--ease) ${DELAY}ms both;
        }
        @keyframes loading-in {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes block-snap {
          from { opacity: 0; transform: translate(-12px, -4px); }
          to   { opacity: 1; transform: translate(0, 0); }
        }
        .loading-blocks [data-step] {
          animation: block-snap ${SNAP}ms var(--ease) both;
          animation-delay: calc(${DELAY}ms + var(--step) * ${SNAP_STAGGER}ms);
        }
        .loading-blocks [data-exec] {
          outline: 2px solid transparent;
        }
        ${execCss()}
        @media (prefers-reduced-motion: reduce) {
          .loading-root,
          .loading-blocks [data-step],
          .loading-blocks [data-exec] { animation: none; }
        }
      `}</style>

      {/* 10px à direita: os braços dos blocos em C pesam à esquerda, e a
          pilha centralizada pela caixa parecia deslocada */}
      <div className="loading-blocks translate-x-2.5" aria-hidden>
        <SolutionBlocks />
      </div>

      <p className="mt-6 font-display text-base font-medium text-ink-2">
        Carregando…
      </p>
    </div>
  )
}
