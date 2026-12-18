export type Level = number[][]

export const LEVEL_WIDTH = 14
export const LEVEL_HEIGHT = 12

// ── Mapas ────────────────────────────────────────────────────────────────────
// Cada nível é desenhado em texto e centralizado na grade de 12 x 14:
//   .  parede    o  caminho    S  início    F  fim
// O personagem começa virado para a primeira direção com caminho,
// na ordem leste, sul, oeste, norte.

const CELL: Record<string, number> = { '.': 0, o: 1, S: 2, F: 3 }

export function drawLevel(map: string[]): Level {
  const height = map.length
  const width = Math.max(...map.map((row) => row.length))
  if (height > LEVEL_HEIGHT || width > LEVEL_WIDTH) {
    throw new Error(`Mapa maior que ${LEVEL_HEIGHT} x ${LEVEL_WIDTH}`)
  }

  const top = Math.floor((LEVEL_HEIGHT - height) / 2)
  const left = Math.floor((LEVEL_WIDTH - width) / 2)
  const level: Level = Array.from({ length: LEVEL_HEIGHT }, () =>
    Array.from({ length: LEVEL_WIDTH }, () => 0),
  )

  map.forEach((row, y) => {
    ;[...row].forEach((char, x) => {
      const cell = CELL[char]
      if (cell === undefined) throw new Error(`Caractere inválido: ${char}`)
      level[top + y][left + x] = cell
    })
  })

  return level
}

export const maps = {
  // Iniciante: uma direção, no máximo uma curva
  reta: ['SooooooF'],
  retaLonga: ['SooooooooooooF'],
  curvaDireita: [
    'Soooo', //
    '....o',
    '....o',
    '....F',
  ],
  curvaEsquerda: [
    'F....', //
    'o....',
    'o....',
    'ooooS',
  ],

  // Intermediário: várias curvas, padrões que se repetem
  escada: [
    'Soo...', //
    '..oo..',
    '...oo.',
    '....oF',
  ],
  escadaLonga: [
    'Soo.....', //
    '..oo....',
    '...oo...',
    '....oo..',
    '.....oo.',
    '......oF',
  ],
  escadaSubindo: [
    '......oF', //
    '.....oo.',
    '....oo..',
    '...oo...',
    '..oo....',
    'Soo.....',
  ],
  voltaEmU: [
    'Sooooo', //
    '.....o',
    '.....o',
    'Fooooo',
  ],
  zigueZague: [
    'Soooooo', //
    '......o',
    'ooooooo',
    'o......',
    'ooooooF',
  ],

  // Avançado: caminhos longos, becos sem saída e ciclos
  serpentina: [
    'Sooooooooooooo',
    '.............o',
    'oooooooooooooo',
    'o.............',
    'oooooooooooooo',
    '.............o',
    'oooooooooooooo',
    'o.............',
    'oooooooooooooF',
  ],
  serpentinaVertical: [
    'S.ooo.ooo',
    'o.o.o.o.o',
    'o.o.o.o.o',
    'o.o.o.o.o',
    'o.o.o.o.o',
    'o.o.o.o.o',
    'o.o.o.o.o',
    'o.o.o.o.o',
    'o.o.o.o.o',
    'o.o.o.o.o',
    'o.o.o.o.o',
    'ooo.ooo.F',
  ],
  espiral: [
    'Soooooooo',
    '........o',
    '.oooooo.o',
    '.o....o.o',
    '.o.oF.o.o',
    '.o.o..o.o',
    '.o.oooo.o',
    '.o......o',
    '.oooooooo',
  ],
  bifurcacao: ['Sooooooo...', '...o...o...', '...o...oooF', '...o.......'],
  becosSemSaida: [
    'Sooooooooo',
    '.o...o...o',
    '.o.ooo.o.o',
    '.o.o...o.o',
    '.ooo.ooooo',
    '.....o....',
    '.ooooooo..',
    '.o.....o..',
    '.F.....o..',
  ],
  labirinto: [
    'Sooooo.ooooo.',
    'o....o.o...o.',
    'o.ooooooo.ooo',
    'o.o.......o.o',
    'ooo.ooooo.o.o',
    '....o...o...o',
    'oooooo.oooooo',
    'o....o.o.o...',
    'o.ooo..o.ooo.',
    'o.o.oooo.o.o.',
    'ooo......o.oF',
  ],
  salaAberta: [
    'Soooo', //
    'ooooo',
    'ooFoo',
    'ooooo',
  ],
  ilha: ['Sooooooo', 'o......o', 'o......o', 'oooooooo', '...F....'],
  // O fim fica dentro de um anel: seguir a parede dá voltas sem entrar
  circuito: [
    'Soooooo', //
    'o.....o',
    'o.ooo.o',
    'ooooo.o',
    'o.oFo.o',
    'o.ooo.o',
    'o.....o',
    'ooooooo',
  ],
  praca: ['Soooooooo', 'o.o.o.o.o', 'ooooooooo', 'o.o.o.o.o', 'ooooooooF'],
  // Extremo: perto do limite de 149 passos, labirintos que ocupam a grade
  // inteira e ciclos onde seguir a parede não chega ao fim
  escadaSemFim: [
    'So.ooo.ooo.ooo',
    '.ooo.ooo.ooo.o',
    '.............o',
    'ooo.ooo.ooo.oo',
    'o.ooo.ooo.ooo.',
    'o.............',
    'oo.ooo.ooo.ooo',
    '.ooo.ooo.ooo.o',
    '.............o',
    'ooo.ooo.ooo.oo',
    'F.ooo.ooo.ooo.',
  ],
  labirintoCompleto: [
    'F.ooooooooooo',
    'o.o.........o',
    'o.S.ooo.ooo.o',
    'o...o.o.o.o.o',
    'ooo.o.ooo.ooo',
    '..o.o........',
    'o.o.ooooooooo',
    'o.o.........o',
    'ooo.ooo.ooooo',
    'o...o.o.o...o',
    'ooooo.ooo.ooo',
  ],
  labirintoComCiclos: [
    'F.ooooooo.ooo',
    'o.o.....o...o',
    'o.o.ooo.ooo.o',
    'o.o.o.o...o.o',
    'ooo.o.Soo.o.o',
    '....o...o.o.o',
    'ooo.ooooo.ooo',
    'o.o.o.......o',
    'o.ooo.ooo.ooo',
    'o.....o.o.o..',
    'ooooooo.ooooo',
  ],
} satisfies Record<string, string[]>

export type MapName = keyof typeof maps
