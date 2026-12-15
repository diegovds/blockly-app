import { app } from '../app.js'
import { db, pool } from '../db/client.js'
import { mazes, users } from '../db/schema/index.js'
import * as mazesService from '../modules/mazes/mazes.service.js'
import * as usersRepository from '../modules/users/users.repository.js'
import * as usersService from '../modules/users/users.service.js'
import { mazeLevelsSchema } from '../modules/mazes/mazes.schema.js'
import { AppError } from '../utils/app-error.js'

const seedUser = {
  name: 'John Doe',
  email: 'john@email.com',
  password: 'blockly123',
}

type Level = number[][]

const LEVEL_WIDTH = 14
const LEVEL_HEIGHT = 12

// ── Mapas ────────────────────────────────────────────────────────────────────
// Cada nível é desenhado em texto e centralizado na grade de 12 x 14:
//   .  parede    o  caminho    S  início    F  fim
// O personagem começa virado para a primeira direção com caminho,
// na ordem leste, sul, oeste, norte.

const CELL: Record<string, number> = { '.': 0, o: 1, S: 2, F: 3 }

function drawLevel(map: string[]): Level {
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

const maps = {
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
} satisfies Record<string, string[]>

type MapName = keyof typeof maps

// ── Jogos ────────────────────────────────────────────────────────────────────
// Do mais simples ao mais difícil, com quantidades de níveis diferentes

const seedChallenges: Array<{ name: string; levels: MapName[] }> = [
  // Iniciante
  { name: 'Primeiros passos', levels: ['reta'] },
  { name: 'Reta e curva', levels: ['retaLonga', 'curvaDireita'] },
  {
    name: 'Esquerda ou direita',
    levels: ['curvaDireita', 'curvaEsquerda', 'escada'],
  },

  // Intermediário
  { name: 'Escadaria', levels: ['escada', 'escadaLonga', 'escadaSubindo'] },
  {
    name: 'Volta em U',
    levels: ['curvaEsquerda', 'voltaEmU', 'zigueZague', 'escadaLonga'],
  },
  {
    name: 'Serpente',
    levels: ['zigueZague', 'serpentina', 'serpentinaVertical'],
  },

  // Avançado
  { name: 'Caracol', levels: ['voltaEmU', 'espiral'] },
  {
    name: 'Bifurcações',
    levels: ['bifurcacao', 'becosSemSaida', 'labirinto'],
  },
  {
    name: 'Salas abertas',
    levels: ['salaAberta', 'ilha', 'circuito', 'praca'],
  },

  // Desafio
  {
    name: 'Grande travessia',
    levels: [
      'retaLonga',
      'escadaLonga',
      'serpentina',
      'bifurcacao',
      'espiral',
      'praca',
    ],
  },
  {
    name: 'Desafio final',
    levels: [
      'reta',
      'curvaEsquerda',
      'escada',
      'voltaEmU',
      'zigueZague',
      'becosSemSaida',
      'espiral',
      'labirinto',
    ],
  },
]

/**
 * Desenha os níveis do jogo e passa pela mesma validação da API, que confere
 * início, fim e se o nível pode ser concluído em até 149 passos
 */
function levelsFor(challenge: { name: string; levels: MapName[] }) {
  const levels = challenge.levels.map((mapName) => drawLevel(maps[mapName]))
  const parsed = mazeLevelsSchema.safeParse(levels)

  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const levelIndex = issue.path[0]
    const mapName =
      typeof levelIndex === 'number' ? challenge.levels[levelIndex] : '?'
    throw new Error(
      `Nível inválido em "${challenge.name}" (mapa ${mapName}): ${issue.message}`,
    )
  }

  return levels
}

async function getOrCreateSeedUser() {
  try {
    return await usersService.createUser(app, seedUser)
  } catch (error) {
    if (!(error instanceof AppError) || error.statusCode !== 409) {
      throw error
    }

    const user = await usersRepository.findUserByEmail(seedUser.email)
    if (!user) throw error

    return usersService.getProfile(user.id)
  }
}

async function clearTables() {
  await db.delete(mazes)
  await db.delete(users)
}

async function main() {
  // Valida todos os níveis antes de apagar qualquer coisa do banco
  const challenges = seedChallenges.map((challenge) => ({
    name: challenge.name,
    levels: levelsFor(challenge),
  }))

  await app.ready()
  await clearTables()

  const user = await getOrCreateSeedUser()
  const profile = await usersService.getProfile(user.id)
  const existingNames = new Set(profile.mazes.map((maze) => maze.name))
  let createdCount = 0

  for (const [index, { name, levels }] of challenges.entries()) {
    if (existingNames.has(name)) continue

    const paddedIndex = String(index + 1).padStart(2, '0')

    await mazesService.create(user.id, {
      name,
      image: `seed/artificial-background-${paddedIndex}.png`,
      preview: `seed/artificial-preview-${paddedIndex}.png`,
      levels,
    })

    createdCount++
  }

  console.log(`Seed finalizado para ${seedUser.email}.`)
  console.log(`Jogos criados nesta execução: ${createdCount}.`)
  console.log(`Senha: ${seedUser.password}`)

  await app.close()
  await pool.end()
}

main().catch(async (error) => {
  console.error('Erro ao rodar seed:', error)
  await app.close()
  await pool.end()
  process.exit(1)
})
