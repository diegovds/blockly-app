'use client'

import { AppModal, AppModalTitle } from '@/components/ui/AppModal'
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

export default function LevelsErrorModal({
  indexes,
  details,
  onClose,
  onGoTo,
}: Props) {
  return (
    <AppModal
      open
      onClose={onClose}
      labelledBy="levels-error-title"
      contentClassName="max-w-sm"
      contentStyle={{
        background: 'hsl(219,46%,11%)',
        border: '1px solid rgba(255,255,255,0.09)',
      }}
    >
      <div className="h-[3px] bg-blockly-vars" />

      <div className="p-6">
        <div
          className="mb-4 flex h-11 w-11 items-center justify-center rounded-full"
          style={{
            background: 'rgba(230,126,34,0.12)',
            border: '1px solid rgba(230,126,34,0.2)',
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            className="text-blockly-vars"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M10 2a8 8 0 100 16A8 8 0 0010 2ZM9 6v5h2V6H9Zm0 7v2h2v-2H9Z"
              fill="currentColor"
            />
          </svg>
        </div>

        <p className="mb-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-blockly-vars">
          // incompleto
        </p>
        <AppModalTitle
          id="levels-error-title"
          className="font-display text-xl font-semibold text-white"
        >
          Níveis com erro
        </AppModalTitle>
        <div
          className="mt-2 text-sm"
          style={{ color: 'rgba(255,255,255,0.45)' }}
        >
          <p>
            Os níveis abaixo não podem ser concluídos. Confira o que ajustar em
            cada um.
          </p>
          <p>Clique em um nível para ir direto até ele.</p>
        </div>

        <div className="mt-5 space-y-2">
          {indexes.map((i) => {
            const detail = details.find(({ index }) => index === i)
            const issueText = detail?.problem
              ? capitalize(detail.problem)
              : `Falta: ${
                  detail
                    ? getLevelIssueText(detail.issues)
                    : 'início, caminho e/ou fim'
                }`

            return (
              <button
                type="button"
                key={i}
                onClick={() => onGoTo(i)}
                className="flex min-h-10 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition"
                style={{
                  background: 'rgba(230,126,34,0.12)',
                  border: '1px solid rgba(230,126,34,0.25)',
                }}
              >
                <span className="font-mono text-xs font-semibold text-blockly-vars">
                  Nível {i}
                </span>
                <span
                  className="text-right text-xs"
                  style={{ color: 'rgba(255,255,255,0.55)' }}
                >
                  {issueText}
                </span>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full rounded-xl py-2.5 text-sm font-medium transition"
          style={{
            border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(255,255,255,0.5)',
          }}
        >
          Fechar
        </button>
      </div>
    </AppModal>
  )
}

function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
