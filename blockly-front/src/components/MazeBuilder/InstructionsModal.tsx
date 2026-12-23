'use client'

import { AppModal, AppModalTitle } from '@/components/ui/AppModal'
import { Icon, type IconName } from '@/components/ui/icon'
import { cn } from '@/lib/utils'

// Ciclo de uma casa a cada clique, na mesma ordem da legenda do editor
const cycle = [
  { label: 'vazio', className: 'border-dashed border-white/30 text-white/60' },
  {
    label: 'caminho',
    className: 'border-blockly-events/40 bg-blockly-events/15 text-white/90',
  },
  {
    label: 'início',
    className: 'border-blockly-loops/50 bg-blockly-loops/20 text-white/90',
  },
  {
    label: 'fim',
    className: 'border-blockly-danger/50 bg-blockly-danger/20 text-white/90',
  },
]

export default function InstructionsModal({
  onClose,
}: {
  onClose: () => void
}) {
  return (
    <AppModal
      open
      onClose={onClose}
      labelledBy="instructions-title"
      contentClassName="max-w-[460px] border border-white/10"
      contentStyle={{ background: 'hsl(219,46%,11%)' }}
    >
      <div className="p-6">
        <p className="font-mono text-xs text-white/45">// ajuda</p>
        <AppModalTitle
          id="instructions-title"
          className="mt-1 font-display text-xl font-medium text-white/90"
        >
          Como usar o editor
        </AppModalTitle>

        <h3 className="mt-6 mb-3 text-xs font-medium text-white/45">
          No labirinto
        </h3>
        <div className="flex flex-col gap-3">
          <Row
            kbd="clique"
            desc="Muda a casa para o próximo tipo. No celular, toque."
          />
          <ol
            aria-label="Ordem dos tipos"
            className="flex flex-wrap items-center gap-1.5 pl-[92px]"
          >
            {cycle.map(({ label, className }) => (
              <li key={label} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    'rounded-md border px-1.5 py-0.5 text-xs leading-none',
                    className,
                  )}
                >
                  {label}
                </span>
                <span aria-hidden="true" className="text-xs text-white/30">
                  →
                </span>
              </li>
            ))}
            <li className="text-xs text-white/45">vazio</li>
          </ol>
          <Row
            kbd="botão dir."
            desc="Volta a casa para o tipo anterior. Só no computador."
          />
        </div>

        <h3 className="mt-6 mb-3 text-xs font-medium text-white/45">Níveis</h3>
        <div className="flex flex-col gap-3">
          <Row icon="plus" desc="Novo: adiciona um nível em branco." />
          <Row icon="copy" desc="Duplicar: copia o último nível." />
          <Row icon="minus" desc="Remover: apaga o último nível." />
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
          <Icon name="info" className="mt-0.5 text-white/45" />
          <p className="text-xs leading-relaxed text-white/60">
            Para salvar, cada nível precisa de um início e um fim ligados por um
            caminho.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 h-11 w-full rounded-lg bg-blockly-loops-on-ink text-sm font-medium text-white transition-[filter] hover:brightness-110"
        >
          Entendido
        </button>
      </div>
    </AppModal>
  )
}

function Row({
  kbd,
  icon,
  desc,
}: {
  kbd?: string
  icon?: IconName
  desc: string
}) {
  return (
    <div className="flex items-center gap-3">
      <kbd className="flex h-8 w-20 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/5 font-mono text-xs text-white/60 shadow-[0_1px_0_rgba(0,0,0,0.3)] select-none">
        {icon ? <Icon name={icon} /> : kbd}
      </kbd>
      <span className="text-sm text-white/60">{desc}</span>
    </div>
  )
}
