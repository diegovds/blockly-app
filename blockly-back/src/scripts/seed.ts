import { app } from '../app.js'
import { db, pool } from '../db/client.js'
import { mazes, users } from '../db/schema/index.js'
import * as mazesService from '../modules/mazes/mazes.service.js'
import * as usersRepository from '../modules/users/users.repository.js'
import * as usersService from '../modules/users/users.service.js'
import { AppError } from '../utils/app-error.js'

const seedUser = {
  name: 'Professor Seed',
  email: 'professor.seed@myblocklymaze.local',
  password: 'blockly123',
}

type Level = number[][]

const EMPTY = 0
const PATH = 1
const START = 2
const FINISH = 3

const emptyLevel = (): Level =>
  Array.from({ length: 12 }, () => Array.from({ length: 14 }, () => EMPTY))

function makeLevel(points: Array<[number, number]>): Level {
  const level = emptyLevel()

  points.forEach(([x, y], index) => {
    level[y][x] =
      index === 0 ? START : index === points.length - 1 ? FINISH : PATH
  })

  return level
}

const levelPatterns: Array<Array<[number, number]>> = [
  [
    [6, 5],
    [7, 5],
    [8, 5],
  ],
  [
    [6, 5],
    [7, 5],
    [8, 5],
    [8, 6],
    [8, 7],
  ],
  [
    [6, 6],
    [6, 5],
    [7, 5],
    [8, 5],
    [8, 6],
    [9, 6],
  ],
  [
    [6, 4],
    [6, 5],
    [6, 6],
    [7, 6],
    [8, 6],
  ],
  [
    [5, 6],
    [6, 6],
    [7, 6],
    [7, 5],
    [7, 4],
    [8, 4],
    [9, 4],
  ],
  [
    [9, 7],
    [8, 7],
    [7, 7],
    [7, 6],
    [7, 5],
    [6, 5],
    [5, 5],
  ],
  [
    [5, 4],
    [6, 4],
    [7, 4],
    [7, 5],
    [7, 6],
    [7, 7],
  ],
  [
    [4, 6],
    [5, 6],
    [6, 6],
    [7, 6],
    [8, 6],
    [9, 6],
    [9, 5],
    [9, 4],
  ],
  [
    [8, 8],
    [8, 7],
    [8, 6],
    [7, 6],
    [6, 6],
    [6, 5],
    [6, 4],
    [5, 4],
  ],
  [
    [4, 5],
    [5, 5],
    [6, 5],
    [6, 6],
    [7, 6],
    [8, 6],
    [8, 7],
    [9, 7],
  ],
  [
    [9, 4],
    [8, 4],
    [7, 4],
    [7, 5],
    [7, 6],
    [6, 6],
    [5, 6],
    [5, 7],
  ],
  [
    [5, 8],
    [5, 7],
    [6, 7],
    [7, 7],
    [7, 6],
    [7, 5],
    [8, 5],
    [9, 5],
  ],
  [
    [3, 6],
    [4, 6],
    [5, 6],
    [6, 6],
    [6, 5],
    [6, 4],
    [7, 4],
    [8, 4],
    [9, 4],
  ],
  [
    [10, 5],
    [9, 5],
    [8, 5],
    [7, 5],
    [7, 6],
    [7, 7],
    [6, 7],
    [5, 7],
  ],
  [
    [4, 4],
    [5, 4],
    [6, 4],
    [6, 5],
    [6, 6],
    [6, 7],
    [7, 7],
    [8, 7],
    [9, 7],
  ],
  [
    [9, 8],
    [9, 7],
    [9, 6],
    [8, 6],
    [7, 6],
    [6, 6],
    [6, 5],
    [6, 4],
    [5, 4],
  ],
  [
    [5, 5],
    [6, 5],
    [7, 5],
    [7, 6],
    [7, 7],
    [8, 7],
    [9, 7],
    [9, 6],
  ],
  [
    [6, 9],
    [6, 8],
    [6, 7],
    [7, 7],
    [8, 7],
    [8, 6],
    [8, 5],
    [9, 5],
  ],
  [
    [10, 6],
    [9, 6],
    [8, 6],
    [7, 6],
    [6, 6],
    [6, 7],
    [6, 8],
    [5, 8],
    [4, 8],
  ],
  [
    [4, 9],
    [5, 9],
    [6, 9],
    [6, 8],
    [7, 8],
    [8, 8],
    [8, 7],
    [8, 6],
    [9, 6],
  ],
]

const seedChallenges = [
  { name: 'Primeira Linha Reta', patterns: [0] },
  { name: 'Subida no Corredor', patterns: [1] },
  { name: 'Primeira Curva', patterns: [2] },
  { name: 'Descida em L', patterns: [3] },
  { name: 'Zigue-zague Curto', patterns: [4] },
  { name: 'Retorno pela Esquerda', patterns: [5] },
  { name: 'Coluna do Explorador', patterns: [6] },
  { name: 'Corredor com Gancho', patterns: [7] },
  { name: 'Volta pelo Centro', patterns: [8] },
  { name: 'Escada para a Direita', patterns: [9] },
  { name: 'Sequencia de Curvas', patterns: [10] },
  { name: 'Caminho Alto e Baixo', patterns: [11] },
  { name: 'Aquecimento em Duas Fases', patterns: [0, 2] },
  { name: 'Viradas Consecutivas', patterns: [3, 4] },
  { name: 'Rota do Retorno', patterns: [5, 8] },
  { name: 'Escada Dupla', patterns: [6, 9] },
  { name: 'Dois Ganchos', patterns: [7, 10] },
  { name: 'Desafio do Centro', patterns: [11, 12] },
  { name: 'Travessia Longa', patterns: [12, 13] },
  { name: 'Circuito em Degraus', patterns: [14, 15] },
  { name: 'Treino de Precisao', patterns: [16, 17, 4] },
  { name: 'Maratona dos Corredores', patterns: [18, 19, 7] },
  { name: 'Labirinto das Viradas', patterns: [10, 15, 2] },
  { name: 'Sequencia do Mestre', patterns: [12, 16, 19] },
  { name: 'Desafio Final dos Blocos', patterns: [14, 18, 11] },
] satisfies Array<{ name: string; patterns: number[] }>

function levelsFor(patternIndexes: number[]) {
  return patternIndexes.map((patternIndex) =>
    makeLevel(levelPatterns[patternIndex]),
  )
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
  await app.ready()
  await clearTables()

  const user = await getOrCreateSeedUser()
  const profile = await usersService.getProfile(user.id)
  const existingNames = new Set(profile.mazes.map((maze) => maze.name))
  let createdCount = 0

  for (const [index, challenge] of seedChallenges.entries()) {
    const { name, patterns } = challenge
    if (existingNames.has(name)) continue

    const paddedIndex = String(index + 1).padStart(2, '0')

    await mazesService.create(user.id, {
      name,
      image: `seed/artificial-background-${paddedIndex}.png`,
      preview: `seed/artificial-preview-${paddedIndex}.png`,
      levels: levelsFor(patterns),
    })

    createdCount++
  }

  console.log(`Seed finalizado para ${seedUser.email}.`)
  console.log(`Jogos criados nesta execucao: ${createdCount}.`)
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
