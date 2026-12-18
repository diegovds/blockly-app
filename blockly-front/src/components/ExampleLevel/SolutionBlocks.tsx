import type React from 'react'

// Cores dos blocos no jogo (hue do Blockly com saturação 0.45 e valor 0.65)
const COLORS = {
  move: '#995ba6', // movimento, hue 290
  logic: '#5ba680', // lógica, hue 150
  loop: '#5ba65b', // repetição, hue 120
} as const

type Color = keyof typeof COLORS

/**
 * Ordem de encaixe (`step`) e nome do bloco na execução (`exec`), em
 * atributos e numa variável CSS. Aqui não fazem nada; a tela de carregamento
 * usa para animar a montagem e destacar o bloco que está rodando.
 */
export type ExecKey = 'loop' | 'if' | 'move' | 'if2' | 'right' | 'left'

function order(step?: number, exec?: ExecKey) {
  return {
    'data-step': step,
    'data-exec': exec,
    style: { '--step': step } as React.CSSProperties,
  }
}

function Field({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-[4px] bg-black/20 px-1.5 py-px">
      {children} <span className="text-white/60">▾</span>
    </span>
  )
}

function Block({
  color,
  step,
  exec,
  children,
}: {
  color: Color
  step?: number
  exec?: ExecKey
  children: React.ReactNode
}) {
  const { style, ...data } = order(step, exec)
  return (
    <div
      {...data}
      className="w-fit whitespace-nowrap rounded-[4px] px-2.5 py-1.5 shadow-[inset_0_-2px_0_rgb(0_0_0_/_0.18)]"
      style={{ ...style, background: COLORS[color] }}
    >
      {children}
    </div>
  )
}

/** Bloco em C: cabeçalho, um ou mais encaixes e a base */
function CBlock({
  color,
  step,
  exec,
  sections,
}: {
  color: Color
  step?: number
  exec?: ExecKey
  sections: { label: React.ReactNode; body: React.ReactNode }[]
}) {
  const bg = { background: COLORS[color] }
  return (
    <div className="w-fit" {...order(step)}>
      {sections.map((section, i) => (
        <div key={i}>
          <div
            className={`w-fit min-w-28 whitespace-nowrap px-2.5 py-1.5 ${
              i === 0 ? 'rounded-t-[4px]' : 'rounded-r-[4px]'
            }`}
            style={bg}
            // Só o cabeçalho fica em destaque quando o bloco roda
            data-exec={i === 0 ? exec : undefined}
          >
            {section.label}
          </div>
          <div className="flex">
            <div className="w-3 shrink-0" style={bg} />
            <div className="flex flex-col gap-1 py-1 pl-0.5">
              {section.body}
            </div>
          </div>
        </div>
      ))}
      <div className="h-3 w-28 rounded-b-[4px] rounded-tr-[4px]" style={bg} />
    </div>
  )
}

/**
 * Uma solução do nível de exemplo (MazePreview), com os blocos e os textos
 * do jogo: anda enquanto há caminho à frente; se não há, vira para onde
 * houver caminho.
 */
export function SolutionBlocks() {
  return (
    <div className="text-[13px] font-medium leading-5 text-white">
      <CBlock
        color="loop"
        step={0}
        exec="loop"
        sections={[
          {
            label: 'repetir até chegar',
            body: (
              <CBlock
                color="logic"
                step={1}
                exec="if"
                sections={[
                  {
                    label: (
                      <>
                        se caminho <Field>à frente</Field>
                      </>
                    ),
                    body: (
                      <Block color="move" step={2} exec="move">
                        mover para frente
                      </Block>
                    ),
                  },
                  {
                    label: 'senão',
                    body: (
                      <CBlock
                        color="logic"
                        step={3}
                        exec="if2"
                        sections={[
                          {
                            label: (
                              <>
                                se caminho <Field>à direita</Field>
                              </>
                            ),
                            body: (
                              <Block color="move" step={4} exec="right">
                                virar <Field>direita ➡</Field>
                              </Block>
                            ),
                          },
                          {
                            label: 'senão',
                            body: (
                              <Block color="move" step={5} exec="left">
                                virar <Field>⬅ esquerda</Field>
                              </Block>
                            ),
                          },
                        ]}
                      />
                    ),
                  },
                ]}
              />
            ),
          },
        ]}
      />
    </div>
  )
}
