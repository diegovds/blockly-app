import { AppError } from '../utils/app-error.js'
import { app } from '../app.js'
import { db, pool } from '../db/client.js'
import { mazes, users } from '../db/schema/index.js'
import * as mazesService from '../modules/mazes/mazes.service.js'
import * as usersRepository from '../modules/users/users.repository.js'
import * as usersService from '../modules/users/users.service.js'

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

const mazeNames = [
  'Trilha dos Primeiros Passos',
  'Volta da Condicao',
  'Corredor dos Loops',
  'Desafio do Marcador',
  'Rota em Zigue-zague',
  'Circuito da Atencao',
  'Ponte dos Blocos',
  'Caminho das Variaveis',
  'Sequencia do Explorador',
  'Passagem do Depurador',
  'Labirinto da Logica',
  'Escada dos Eventos',
  'Teste das Repeticoes',
  'Mapa do Algoritmo',
  'Jornada Final',
  'Atalho dos Condicionais',
  'Curva da Funcao',
  'Desvio Calculado',
  'Trilha do Pensamento',
  'Rota da Recursao',
  'Passo a Passo',
  'Cruzamento dos Comandos',
  'Caminho Duplo',
  'Laço do Heroi',
  'Portal dos Blocos',
  'Viagem pela Grade',
  'Circuito Fechado',
  'Espiral do Codigo',
  'Corrida do Personagem',
  'Desvio em L',
  'Caminho Serpentina',
  'Volta ao Inicio',
  'Trilha Invertida',
  'Sequencia Dupla',
  'Bifurcacao',
  'Escada Lateral',
  'Corredor Estreito',
  'Rota em Z',
  'Caminho da Logica',
  'Desafio da Repeticao',
  'Loop Infinito Controlado',
  'Jornada do Iniciante',
  'Passagem Oculta',
  'Grade de Decisoes',
  'Mapa da Sequencia',
  'Trilha Cruzada',
  'Circuito da Funcao',
  'Caminho do Algoritmo',
  'Desafio Final',
  'Mestre dos Blocos',
]

function levelsFor(index: number) {
  const total = (index % 3) + 1
  const start = (index * 2) % levelPatterns.length

  return Array.from({ length: total }, (_, levelIndex) => {
    const pattern = levelPatterns[(start + levelIndex) % levelPatterns.length]
    return makeLevel(pattern)
  })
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

  for (const [index, name] of mazeNames.entries()) {
    if (existingNames.has(name)) continue

    const paddedIndex = String(index + 1).padStart(2, '0')

    await mazesService.create(user.id, {
      name,
      image: `seed/artificial-background-${paddedIndex}.png`,
      preview: `seed/artificial-preview-${paddedIndex}.png`,
      levels: levelsFor(index),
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
