'use client'

import { AppModal, AppModalTitle } from '@/components/ui/AppModal'
import type { ReactNode } from 'react'
import { FiEye } from 'react-icons/fi'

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
  /** Rótulos dos encaixes internos (formato em C), como "fazer" e "senão" */
  slots?: string[]
  /** Se o bloco aceita outro encaixado embaixo */
  next?: boolean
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
    desc: 'gira para a esquerda ou para a direita, sem sair da casa',
  },
  {
    category: 'logica',
    label: (
      <>
        se caminho <Field>à frente</Field>
      </>
    ),
    slots: ['fazer'],
    desc: 'só executa o que está dentro se houver caminho',
  },
  {
    category: 'logica',
    label: (
      <>
        se caminho <Field>à frente</Field>
      </>
    ),
    slots: ['fazer', 'senão'],
    desc: 'escolhe entre dois caminhos: um se houver passagem, outro se não',
  },
  {
    category: 'repeticao',
    label: 'repetir até chegar',
    slots: ['fazer'],
    next: false,
    desc: 'repete os blocos de dentro até alcançar o fim',
  },
]

const STEPS = [
  'Arraste blocos da caixa à esquerda para a área de trabalho',
  'Encaixe um embaixo do outro, na ordem em que devem acontecer',
  'Clique em Executar e acompanhe o personagem no labirinto',
  'Se ele bater numa parede, clique em Resetar, ajuste e tente de novo',
]

export default function HowToPlayModal({
  onClose,
  onShowSolution,
  canShowSolution = true,
}: {
  onClose: () => void
  /** Monta a solução do nível atual; sem ela, o botão não aparece */
  onShowSolution?: () => void
  canShowSolution?: boolean
}) {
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
        <div className="space-y-3">
          {BLOCKS.map(({ category, label, slots, next, desc }) => (
            <div key={desc} className="flex items-center gap-3">
              <MiniBlock category={category} slots={slots} next={next}>
                {label}
              </MiniBlock>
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

        {onShowSolution && (
          <p
            className="mt-5 text-[12px] leading-relaxed"
            style={{ color: 'rgba(255,255,255,0.45)' }}
          >
            Travou?{' '}
            <span style={{ color: 'rgba(255,255,255,0.7)' }}>Ver solução</span>{' '}
            monta os blocos que resolvem o nível atual. Se você usar, a
            conclusão do labirinto não conta nas execuções.
          </p>
        )}

        <div className={`flex gap-2 ${onShowSolution ? 'mt-3' : 'mt-5'}`}>
          {onShowSolution && (
            <button
              type="button"
              disabled={!canShowSolution}
              onClick={() => {
                onShowSolution()
                onClose()
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold transition-colors hover:bg-white/[0.06] disabled:opacity-35"
              style={{
                border: '1px solid rgba(255,255,255,0.14)',
                color: 'rgba(255,255,255,0.75)',
              }}
            >
              <FiEye className="h-3.5 w-3.5" /> Ver solução
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 active:translate-y-0"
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

/**
 * Miniatura de um bloco do editor na cor da categoria. Blocos com `slots`
 * ganham o formato em C do Blockly: uma linha por encaixe interno ("fazer",
 * "senão") com um espaço tracejado onde outros blocos se encaixam
 */
function MiniBlock({
  category,
  slots = [],
  next = true,
  children,
}: {
  category: BlockCategory
  slots?: string[]
  next?: boolean
  children: ReactNode
}) {
  const color = BLOCK_COLOR[category]
  const hasSlots = slots.length > 0

  return (
    <div
      aria-hidden
      className="relative w-[180px] shrink-0 select-none text-[11px] font-medium text-white"
    >
      <div
        className={`flex items-center whitespace-nowrap px-2.5 py-1.5 ${
          hasSlots ? 'rounded-t-[4px]' : 'rounded-[4px]'
        }`}
        style={{ background: color }}
      >
        {children}
      </div>

      {slots.map((slot, i) => (
        <div key={slot}>
          {/* barra entre um encaixe e o próximo, como no "se… senão" */}
          {i > 0 && (
            <div className="h-1 w-full" style={{ background: color }} />
          )}
          <div className="flex">
            <div
              className="flex w-12 shrink-0 items-start px-2.5 pt-1 text-white/85"
              style={{ background: color }}
            >
              {slot}
            </div>
            <div className="flex-1 py-1 pl-1">
              <div
                className="h-4 w-20 rounded-[3px]"
                style={{ border: '1px dashed rgba(255,255,255,0.2)' }}
              />
            </div>
          </div>
        </div>
      ))}

      {hasSlots && (
        <div
          className="h-2.5 w-20 rounded-b-[4px] rounded-tr-[4px]"
          style={{ background: color }}
        />
      )}

      {/* aba inferior: onde o próximo bloco se conecta */}
      {next && (
        <span
          className="absolute -bottom-[3px] left-3 h-[3px] w-4 rounded-b-[2px]"
          style={{ background: color }}
        />
      )}
    </div>
  )
}

function Field({ children }: { children: ReactNode }) {
  return (
    <span className="ml-1 rounded-[3px] bg-white/90 px-1 py-px text-[10px] text-black/75">
      {children}
    </span>
  )
}
