'use client'

import { AppModal, AppModalTitle } from '@/components/ui/AppModal'
import { Icon } from '@/components/ui/icon'
import {
  getLevelIssueText,
  type LevelIssue,
} from '@/utils/mazeBuilderUtilities'

type Props = {
  indexes: number[]
  details: LevelIssue[]
  onClose: () => void
  onGoTo: (level: number) => void
}

// getLevelIssues devolve o que está errado em cada nível; aqui vira frase:
// o que falta vai junto ("falta o início e o fim") e o que sobra à parte
const missing: Record<string, string> = {
  início: 'o início',
  caminho: 'o caminho',
  fim: 'o fim',
}
const extra: Record<string, string> = {
  'apenas um início': 'tem mais de um início',
  'apenas um fim': 'tem mais de um fim',
}

function describe(detail: LevelIssue | undefined) {
  if (!detail) return 'Confira o início, o caminho e o fim.'
  let text = detail.problem
  if (!text) {
    const lacks = detail.issues
      .filter((i) => i in missing)
      .map((i) => missing[i])
    const parts = [
      ...(lacks.length ? [`falta ${getLevelIssueText(lacks)}`] : []),
      ...detail.issues.filter((i) => i in extra).map((i) => extra[i]),
    ]
    text = parts.join(' e ')
  }
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`
}

/** Lista os níveis que impedem o salvamento, com atalho para cada um */
export default function LevelsErrorModal({
  indexes,
  details,
  onClose,
  onGoTo,
}: Props) {
  const title =
    indexes.length === 1
      ? `O nível ${indexes[0]} precisa de ajuste`
      : `${indexes.length} níveis precisam de ajuste`

  return (
    <AppModal
      open
      onClose={onClose}
      labelledBy="levels-error-title"
      contentClassName="max-w-sm border border-white/10 p-6"
      contentStyle={{ background: 'hsl(219,46%,11%)' }}
    >
      <AppModalTitle
        id="levels-error-title"
        className="font-display text-xl font-medium leading-snug text-white/90"
      >
        {title}
      </AppModalTitle>
      <p className="mt-2 text-sm leading-6 text-white/60">
        O jogo só é salvo quando todos os níveis podem ser resolvidos. Escolha
        um nível para ir até ele.
      </p>

      <ul className="mt-5 flex flex-col gap-2">
        {indexes.map((i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => onGoTo(i)}
              className="group flex w-full items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-left transition-colors hover:border-white/20 hover:bg-white/[0.08]"
            >
              <span
                aria-hidden="true"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-blockly-danger/60 bg-blockly-danger/20 font-mono text-xs font-medium tabular-nums text-blockly-danger"
              >
                {i}
              </span>
              <span className="min-w-0 flex-1 text-sm text-white/60">
                <span className="sr-only">Nível {i}: </span>
                {describe(details.find(({ index }) => index === i))}
              </span>
              <Icon
                name="arrowRight"
                className="text-white/30 transition-colors group-hover:text-white/60"
              />
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="h-10 rounded-lg border border-white/15 px-4 text-sm font-medium text-white/60 transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white/90"
        >
          Fechar
        </button>
      </div>
    </AppModal>
  )
}
