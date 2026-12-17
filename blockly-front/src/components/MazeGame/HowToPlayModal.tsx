'use client'

import { AppModal, AppModalTitle } from '@/components/ui/AppModal'
import { Icon } from '@/components/ui/icon'
import { cn } from '@/lib/utils'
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

const STEPS: ReactNode[] = [
  'Arraste blocos da caixa à esquerda para a área de trabalho',
  'Encaixe um embaixo do outro, na ordem em que devem acontecer',
  <>
    Clique em Executar e acompanhe o personagem. O bloco que está rodando fica
    com contorno amarelo, e o botão{' '}
    <kbd className="rounded border border-white/15 bg-white/5 px-1 font-mono text-[11px] text-white/75">
      1×
    </kbd>{' '}
    acelera a animação para 2×
  </>,
  'Se ele bater numa parede, clique em Recomeçar, ajuste e tente de novo',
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
      contentClassName="max-w-[460px] border border-white/10"
      contentStyle={{ background: 'hsl(219,46%,11%)' }}
    >
      <div className="p-6">
        <p className="font-mono text-xs text-white/45">// ajuda</p>
        <AppModalTitle
          id="how-to-play-title"
          className="mt-1 font-display text-xl font-medium text-white/90"
        >
          Como jogar
        </AppModalTitle>
        <p className="mt-2 text-sm leading-6 text-white/60">
          Monte um programa com blocos que leve o personagem do início até o
          marcador de chegada. Cada nível concluído libera o próximo.
        </p>

        {/* Passos */}
        <SectionLabel className="mt-6">Passo a passo</SectionLabel>
        <ol className="space-y-2">
          {STEPS.map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md border border-white/15 bg-white/5 font-mono text-xs tabular-nums text-white/60">
                {i + 1}
              </span>
              <span className="text-sm leading-5 text-white/60">{step}</span>
            </li>
          ))}
        </ol>

        {/* Blocos */}
        <SectionLabel className="mt-6">Blocos</SectionLabel>
        <div className="space-y-3">
          {BLOCKS.map(({ category, label, slots, next, desc }) => (
            <div key={desc} className="flex items-center gap-3">
              <MiniBlock category={category} slots={slots} next={next}>
                {label}
              </MiniBlock>
              <span className="text-xs leading-snug text-white/60">{desc}</span>
            </div>
          ))}
        </div>

        {/* Nota */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
          <Icon name="info" className="mt-0.5 text-white/45" />
          <p className="text-xs leading-relaxed text-white/60">
            Para apagar um bloco, arraste-o até a lixeira no canto da área de
            trabalho, ou selecione-o e aperte{' '}
            <kbd className="rounded border border-white/15 bg-white/5 px-1 font-mono text-[11px] text-white/75">
              Delete
            </kbd>
            .
          </p>
        </div>

        {onShowSolution && (
          <p className="mt-6 text-xs leading-relaxed text-white/45">
            Travou? <span className="text-white/75">Ver solução</span> monta os
            blocos que resolvem o nível atual. Se você usar, a partida não conta
            nas jogadas do labirinto.
          </p>
        )}

        <div className={cn('flex gap-2', onShowSolution ? 'mt-3' : 'mt-6')}>
          {onShowSolution && (
            <button
              type="button"
              disabled={!canShowSolution}
              onClick={() => {
                onShowSolution()
                onClose()
              }}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 text-sm font-medium text-white/75 transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white/90 disabled:opacity-40"
            >
              <Icon name="eye" /> Ver solução
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="h-11 flex-1 rounded-lg bg-blockly-loops text-sm font-medium text-white transition-[filter] hover:brightness-110"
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
    <h3 className={cn('mb-3 text-xs font-medium text-white/45', className)}>
      {children}
    </h3>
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
                style={{ border: '1px dashed rgba(255,255,255,0.3)' }}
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
    <span className="ml-1 rounded-[3px] bg-white/90 px-1 py-px text-[11px] text-black/75">
      {children}
    </span>
  )
}
