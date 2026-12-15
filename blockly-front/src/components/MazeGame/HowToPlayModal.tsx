'use client'

import { AppModal, AppModalTitle } from '@/components/ui/AppModal'
import type { ReactNode } from 'react'

// Cores reais dos blocos no editor: hue do Blockly (290, 150, 120)
// convertido com saturação 0.45 e valor 0.65, os padrões da biblioteca
const BLOCK_COLOR = {
  movimento: '#995ba5',
  logica: '#5ba580',
  repeticao: '#5ba55b',
} as const

type BlockCategory = keyof typeof BLOCK_COLOR

const BLOCKS: Array<{
  category: BlockCategory
  label: ReactNode
  desc: string
}> = [
  {
    category: 'movimento',
    label: 'mover para frente',
    desc: 'anda uma casa na direção em que está virado',
  },
  {
    category: 'movimento',
    label: (
      <>
        virar <Field>esquerda</Field>
      </>
    ),
    desc: 'gira no lugar, sem sair da casa',
  },
  {
    category: 'logica',
    label: (
      <>
        se caminho <Field>à frente</Field>
      </>
    ),
    desc: 'só executa o que está dentro se houver caminho',
  },
  {
    category: 'repeticao',
    label: 'repetir até chegar',
    desc: 'repete os blocos de dentro até alcançar o fim',
  },
]

const STEPS = [
  'Arraste blocos da caixa à esquerda para a área de trabalho',
  'Encaixe um embaixo do outro, na ordem em que devem acontecer',
  'Clique em Executar e acompanhe o personagem no labirinto',
  'Se ele bater numa parede, clique em Resetar, ajuste e tente de novo',
]

export default function HowToPlayModal({ onClose }: { onClose: () => void }) {
  return (
    <AppModal
      open
      onClose={onClose}
      labelledBy="how-to-play-title"
      contentClassName="max-w-[460px]"
      contentStyle={{
        background: 'hsl(219,46%,11%)',
        border: '1px solid rgba(255,255,255,0.09)',
      }}
    >
      <div className="h-[3px] bg-blockly-motion" />

      <div className="p-6">
        <p className="mb-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-blockly-motion">
          // ajuda
        </p>
        <AppModalTitle
          id="how-to-play-title"
          className="font-display text-[22px] font-semibold leading-tight text-white"
        >
          Como jogar
        </AppModalTitle>
        <p
          className="mt-2 text-[13px] leading-relaxed"
          style={{ color: 'rgba(255,255,255,0.55)' }}
        >
          Monte um programa com blocos que leve o personagem do início até o
          marcador de chegada. Cada nível concluído libera o próximo.
        </p>

        {/* Passos */}
        <SectionLabel className="mt-5">passo a passo</SectionLabel>
        <ol className="space-y-2">
          {STEPS.map((step, i) => (
            <li key={step} className="flex items-start gap-3">
              <span
                className="grid h-5 w-5 shrink-0 place-items-center rounded-md font-mono text-[10px] font-semibold tabular-nums"
                style={{
                  background: 'rgba(255,255,255,0.07)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  color: 'rgba(255,255,255,0.7)',
                }}
              >
                {i + 1}
              </span>
              <span
                className="text-[13px] leading-5"
                style={{ color: 'rgba(255,255,255,0.65)' }}
              >
                {step}
              </span>
            </li>
          ))}
        </ol>

        <div
          className="my-4 h-px"
          style={{ background: 'rgba(255,255,255,0.08)' }}
        />

        {/* Blocos */}
        <SectionLabel>blocos</SectionLabel>
        <div className="space-y-2">
          {BLOCKS.map(({ category, label, desc }) => (
            <div key={desc} className="flex items-center gap-3">
              <MiniBlock category={category}>{label}</MiniBlock>
              <span
                className="text-[12px] leading-snug"
                style={{ color: 'rgba(255,255,255,0.55)' }}
              >
                {desc}
              </span>
            </div>
          ))}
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
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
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
            Para apagar um bloco, arraste-o até a{' '}
            <strong style={{ color: 'rgba(255,255,255,0.88)' }}>lixeira</strong>{' '}
            no canto da área de trabalho ou selecione-o e aperte{' '}
            <strong style={{ color: 'rgba(255,255,255,0.88)' }}>Delete</strong>.
          </p>
        </div>

        <button
          type="button"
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
    </AppModal>
  )
}

function SectionLabel({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <p
      className={`mb-2 font-mono text-[9px] uppercase tracking-[0.16em] ${className}`}
      style={{ color: 'rgba(255,255,255,0.25)' }}
    >
      {children}
    </p>
  )
}

/** Miniatura de um bloco do editor, com o encaixe no topo e a cor da categoria */
function MiniBlock({
  category,
  children,
}: {
  category: BlockCategory
  children: ReactNode
}) {
  const color = BLOCK_COLOR[category]
  return (
    <span
      className="relative flex w-[156px] shrink-0 select-none items-center whitespace-nowrap rounded-[4px] px-2.5 py-1.5 text-[11px] font-medium text-white"
      style={{
        background: color,
        boxShadow: 'inset 0 -2px 0 rgba(0,0,0,0.18)',
      }}
    >
      {/* encaixe inferior, como a aba de conexão dos blocos do Blockly */}
      <span
        aria-hidden
        className="absolute -bottom-[3px] left-3 h-[3px] w-4 rounded-b-[2px]"
        style={{ background: color }}
      />
      {children}
    </span>
  )
}

function Field({ children }: { children: ReactNode }) {
  return (
    <span className="ml-1 rounded-[3px] bg-white/90 px-1 py-px text-[10px] text-black/75">
      {children}
    </span>
  )
}
