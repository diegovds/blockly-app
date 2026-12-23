/**
 * Blocos, tema e toolbox do Blockly da página de jogar. A demo da página
 * Sobre usa os mesmos, para os blocos ficarem idênticos aos do jogo.
 */

export function defineMazeTheme(B: any) {
  return B.Theme.defineTheme('mazeDark', {
    base: B.Themes.Classic,
    componentStyles: {
      workspaceBackgroundColour: 'hsl(219,46%,10%)',
      toolboxBackgroundColour: 'hsl(219,24%,14%)',
      toolboxForegroundColour: 'hsl(42,28%,91%)',
      flyoutBackgroundColour: 'hsl(219,24%,14%)',
      flyoutForegroundColour: 'hsl(42,28%,91%)',
      flyoutOpacity: 1,
      scrollbarColour: 'hsl(219,18%,28%)',
      scrollbarOpacity: 0.8,
    },
  })
}

export function registerMazeBlocks(B: any, javascriptGenerator: any) {
  // ── Block definitions ──
  const defs: Array<{
    type: string
    json: object
    gen: (b: any, g: any) => string
  }> = [
    {
      type: 'maze_move',
      json: {
        type: 'maze_move',
        message0: 'mover para frente',
        previousStatement: null,
        nextStatement: null,
        colour: 290,
      },
      gen: () => `moveForward();\n`,
    },
    {
      type: 'maze_turn',
      json: {
        type: 'maze_turn',
        message0: 'virar %1',
        args0: [
          {
            type: 'field_dropdown',
            name: 'DIR',
            options: [
              ['⬅ esquerda', 'L'],
              ['direita ➡', 'R'],
            ],
          },
        ],
        previousStatement: null,
        nextStatement: null,
        colour: 290,
      },
      gen: (b) =>
        b.getFieldValue('DIR') === 'L' ? `turnLeft();\n` : `turnRight();\n`,
    },
    {
      type: 'maze_if',
      json: {
        type: 'maze_if',
        message0: 'se caminho %1',
        message1: 'fazer %1',
        args0: [
          {
            type: 'field_dropdown',
            name: 'DIR',
            options: [
              ['à frente', 'F'],
              ['à esquerda', 'L'],
              ['à direita', 'R'],
            ],
          },
        ],
        args1: [{ type: 'input_statement', name: 'DO' }],
        previousStatement: null,
        nextStatement: null,
        colour: 150,
      },
      gen: (b, g) => {
        const fn =
          b.getFieldValue('DIR') === 'F'
            ? 'isPathForward'
            : b.getFieldValue('DIR') === 'L'
              ? 'isPathLeft'
              : 'isPathRight'
        return `if (${fn}()) {\n${g.statementToCode(b, 'DO')}}\n`
      },
    },
    {
      type: 'maze_ifelse',
      json: {
        type: 'maze_ifelse',
        message0: 'se caminho %1',
        message1: 'fazer %1',
        message2: 'senão %1',
        args0: [
          {
            type: 'field_dropdown',
            name: 'DIR',
            options: [
              ['à frente', 'F'],
              ['à esquerda', 'L'],
              ['à direita', 'R'],
            ],
          },
        ],
        args1: [{ type: 'input_statement', name: 'DO' }],
        args2: [{ type: 'input_statement', name: 'ELSE' }],
        previousStatement: null,
        nextStatement: null,
        colour: 150,
      },
      gen: (b, g) => {
        const fn =
          b.getFieldValue('DIR') === 'F'
            ? 'isPathForward'
            : b.getFieldValue('DIR') === 'L'
              ? 'isPathLeft'
              : 'isPathRight'
        return `if (${fn}()) {\n${g.statementToCode(b, 'DO')}} else {\n${g.statementToCode(b, 'ELSE')}}\n`
      },
    },
    {
      type: 'maze_forever',
      json: {
        type: 'maze_forever',
        message0: 'repetir até chegar',
        message1: 'fazer %1',
        args1: [{ type: 'input_statement', name: 'DO' }],
        previousStatement: null,
        colour: 120,
      },
      gen: (b, g) => `while (notDone()) {\n${g.statementToCode(b, 'DO')}}\n`,
    },
  ]

  defs.forEach(({ type, json, gen }) => {
    B.Blocks[type] = {
      init() {
        ;(this as any).jsonInit(json)
      },
    }
    ;(javascriptGenerator as any).forBlock[type] = gen
  })
}

export const MAZE_TOOLBOX = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: 'Movimento',
      colour: '290',
      contents: [
        { kind: 'block', type: 'maze_move' },
        { kind: 'block', type: 'maze_turn', fields: { DIR: 'L' } },
        { kind: 'block', type: 'maze_turn', fields: { DIR: 'R' } },
      ],
    },
    {
      kind: 'category',
      name: 'Lógica',
      colour: '150',
      contents: [
        { kind: 'block', type: 'maze_if' },
        { kind: 'block', type: 'maze_ifelse' },
      ],
    },
    {
      kind: 'category',
      name: 'Repetição',
      colour: '120',
      contents: [{ kind: 'block', type: 'maze_forever' }],
    },
  ],
}

const DARK_CSS = `
        .blocklyMainBackground { fill: hsl(219,46%,10%) !important; }
        .blocklyToolbox,
        .blocklyToolboxDiv {
          background: hsl(219,24%,14%) !important;
          background-color: hsl(219,24%,14%) !important;
          border-right: 1px solid hsl(219,18%,24%) !important;
          color: hsl(42,28%,91%) !important;
        }
        .blocklyToolboxContents,
        .blocklyToolboxCategory,
        .blocklyTreeRoot,
        .blocklyTreeRow,
        .blocklyFlyout,
        .blocklyFlyout .blocklyWorkspace,
        .blocklyFlyout .blocklyBlockCanvas {
          background: hsl(219,24%,14%) !important;
          background-color: hsl(219,24%,14%) !important;
        }
        .blocklyTreeRow {
          transition: background 0.15s;
          color: hsl(120,12%,84%) !important;
        }
        .blocklyTreeRow:hover { background: rgba(214,163,12,0.12) !important; }
        .blocklySelected > .blocklyTreeRow { background: rgba(214,163,12,0.18) !important; }
        /* Bloco que está rodando: contorno amarelo. Sem o filtro de relevo
           padrão, que clareia o bloco e o faz parecer desativado. */
        .blocklyHighlighted > .blocklyPath {
          stroke: hsl(var(--cat-events)) !important;
          stroke-width: 3px !important;
          filter: none !important;
        }
        .blocklyTreeLabel {
          color: hsl(42,28%,91%) !important;
          font-family: var(--font-display), sans-serif !important;
          font-size: 12px !important;
          letter-spacing: 0.03em;
        }
        .blocklyFlyoutBackground,
        .blocklyToolboxBackground {
          fill: hsl(219,24%,14%) !important;
          fill-opacity: 1 !important;
          stroke: none !important;
          stroke-width: 0 !important;
          filter: none !important;
        }
        .blocklyFlyout { filter: none !important; box-shadow: none !important; }
        .blocklyFlyout > svg { overflow: hidden !important; }
        .blocklyScrollbarBackground { fill: transparent !important; stroke: none !important; }
        .blocklyScrollbarHandle { fill: rgba(255,255,255,0.12) !important; }
        .blocklyScrollbarHandle:hover { fill: rgba(255,255,255,0.25) !important; }
        .blocklyScrollbarVertical,
        .blocklyScrollbarHorizontal { display: none !important; }
        .blocklyTreeIcon { display: none !important; }
        .blocklyToolboxDiv .blocklyTreeLabel { padding: 4px 8px !important; }
      `

// Mais de um espaço de trabalho pode usar o CSS: só sai com o último
let cssUsers = 0

export function injectBlocklyDarkCss() {
  cssUsers++
  if (document.getElementById('blockly-dark')) return
  const style = document.createElement('style')
  style.id = 'blockly-dark'
  style.textContent = DARK_CSS
  document.head.appendChild(style)
}

export function removeBlocklyDarkCss() {
  cssUsers = Math.max(0, cssUsers - 1)
  if (cssUsers === 0) document.getElementById('blockly-dark')?.remove()
}
