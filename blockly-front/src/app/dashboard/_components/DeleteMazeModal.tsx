'use client'

import { AppModal, AppModalTitle } from '@/components/ui/AppModal'
import type { GetUsers200MazesItem } from '@/http/api'
import { parseLevels } from '@/utils/level-preview'

type Props = {
  maze: GetUsers200MazesItem | null
  pending: boolean
  /** Motivo da última falha; o modal fica aberto para tentar de novo */
  error?: string
  onConfirm: () => void
  onClose: () => void
}

/** Confirmação de exclusão: diz o que se perde, sem enfeite */
export function DeleteMazeModal({
  maze,
  pending,
  error,
  onConfirm,
  onClose,
}: Props) {
  const levelCount = maze
    ? parseLevels('levels' in maze ? maze.levels : undefined).length
    : 0
  const levelsText =
    levelCount > 1
      ? `os ${levelCount} níveis`
      : levelCount === 1
        ? 'o nível'
        : ''

  return (
    <AppModal
      open={!!maze}
      onClose={onClose}
      labelledBy="delete-maze-title"
      contentClassName="max-w-sm p-6"
    >
      <AppModalTitle
        id="delete-maze-title"
        className="font-display text-xl leading-snug font-semibold text-ink"
      >
        Excluir &quot;{maze?.name}&quot;?
      </AppModalTitle>
      <p className="mt-2 text-sm leading-6 text-ink-3">
        {levelsText ? `O jogo e ${levelsText} saem` : 'O jogo sai'} do site e o
        link para de funcionar. Não dá para desfazer.
      </p>
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-blockly-danger/40 bg-blockly-danger/10 px-3 py-2 text-sm leading-6 text-ink"
        >
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          autoFocus
          onClick={onClose}
          className="inline-flex h-10 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium text-ink-2 transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-motion focus-visible:outline-solid"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className="inline-flex h-10 items-center justify-center rounded-lg bg-blockly-danger px-4 text-sm font-semibold text-white transition-[filter] hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blockly-danger focus-visible:outline-solid disabled:opacity-60"
        >
          {pending ? 'Excluindo…' : error ? 'Tentar de novo' : 'Excluir'}
        </button>
      </div>
    </AppModal>
  )
}
