'use client'

import { AppModal, AppModalTitle } from '@/components/ui/AppModal'

type Props = { level: number; onClose: () => void; onConfirm: () => void }

/** Confirmação para remover o último nível do editor */
export default function RemoveLevelModal({ level, onClose, onConfirm }: Props) {
  return (
    <AppModal
      open
      onClose={onClose}
      labelledBy="remove-level-title"
      contentClassName="max-w-sm border border-white/10 p-6"
      contentStyle={{ background: 'hsl(219,46%,11%)' }}
    >
      <AppModalTitle
        id="remove-level-title"
        className="font-display text-xl font-medium leading-snug text-white/90"
      >
        Remover o nível {level}?
      </AppModalTitle>
      <p className="mt-2 text-sm leading-6 text-white/60">
        O que você desenhou nele se perde. Não dá para desfazer.
      </p>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="h-10 rounded-lg border border-white/15 px-4 text-sm font-medium text-white/60 transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white/90"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="h-10 rounded-lg bg-blockly-danger px-4 text-sm font-medium text-white transition-[filter] hover:brightness-110"
        >
          Remover
        </button>
      </div>
    </AppModal>
  )
}
