import { eq } from 'drizzle-orm'
import { app } from '../app.js'
import { env } from '../config/env.js'
import { db, pool } from '../db/client.js'
import { mazes, playSessions, users } from '../db/schema/index.js'
import * as mazesService from '../modules/mazes/mazes.service.js'
import { mazeLevelsSchema } from '../modules/mazes/mazes.schema.js'
import * as usersService from '../modules/users/users.service.js'
import { deleteFile, saveSeedImage } from '../utils/upload.js'
import {
  seedGames,
  seedUsers,
  type SeedGame,
  type SeedUserKey,
} from './seed/games.js'
import { attemptsFor } from './seed/attempts.js'
import { renderBackground, renderPreview } from './seed/images.js'
import { drawLevel, maps } from './seed/maps.js'
import { scenes } from './seed/scenes.js'

// Seed: 25 jogos de 5 autores, criados em datas diferentes e com quantidades
// de jogadas variadas, cada jogada com a tentativa correspondente (e mais
// algumas abandonadas), para as estatísticas do painel. As imagens são geradas aqui (seed/scenes.ts) e vão
// para o storage configurado: Cloudinary com STORAGE_DRIVER=cloudinary,
// pasta uploads/ com local.
//
// Atenção: apaga TODOS os jogos e usuários do banco antes de recriar, e as
// imagens desses jogos no storage (menos as do próprio seed, sobrescritas).

const DEFAULT_PASSWORD = 'blockly123'
const password = env.SEED_USER_PASSWORD ?? DEFAULT_PASSWORD

const DAY = 24 * 60 * 60 * 1000

/**
 * Imagem enviada pelo próprio seed (seed/<cena> no Cloudinary, seed-<cena>
 * em uploads/). Essas não são apagadas: o upload desta execução já as
 * sobrescreveu, e apagar removeria as imagens novas.
 */
function isSeedFile(file: string) {
  return (
    file.startsWith('cloudinary:seed/') ||
    file.startsWith('seed-') ||
    file.includes('/image/upload/seed/') ||
    /\/image\/upload\/v\d+\/seed\//.test(file)
  )
}

/** Apaga do storage as imagens dos jogos que vão sair do banco */
async function deleteMazeImages() {
  const rows = await db
    .select({ image: mazes.image, preview: mazes.preview })
    .from(mazes)
  const files = [
    ...new Set(rows.flatMap((row) => [row.image, row.preview])),
  ].filter((file) => file && !isSeedFile(file))

  let failed = 0
  for (const file of files) {
    try {
      await deleteFile(file)
    } catch (error) {
      // Uma imagem que já não existe não deve impedir o seed
      failed++
      console.warn(`  Não foi possível apagar ${file}:`, error)
    }
  }

  console.log(
    `Imagens antigas apagadas: ${files.length - failed} de ${files.length}.`,
  )
}

/** Data N dias atrás, com hora variada para os jogos não se alinharem */
function daysAgo(days: number, index: number) {
  const date = new Date(Date.now() - days * DAY)
  date.setHours(8 + ((index * 5) % 14), (index * 17) % 60, 0, 0)
  return date
}

/**
 * Desenha os níveis do jogo e passa pela mesma validação da API, que confere
 * início, fim e se o nível pode ser concluído em até 149 passos
 */
function levelsFor(game: SeedGame) {
  const levels = game.levels.map((mapName) => drawLevel(maps[mapName]))
  const parsed = mazeLevelsSchema.safeParse(levels)

  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    const levelIndex = issue.path[0]
    const mapName =
      typeof levelIndex === 'number' ? game.levels[levelIndex] : '?'
    throw new Error(
      `Nível inválido em "${game.name}" (mapa ${mapName}): ${issue.message}`,
    )
  }

  return levels
}

/** Gera fundo e preview do jogo e envia os dois para o storage */
async function uploadImages(game: SeedGame, firstLevel: number[][]) {
  const background = await renderBackground(scenes[game.scene]())
  const preview = await renderPreview(background, firstLevel)

  const image = await saveSeedImage(background, game.scene)
  const previewFile = await saveSeedImage(preview, `${game.scene}-preview`)
  return { image, preview: previewFile }
}

async function main() {
  // Valida tudo antes de mexer no storage ou no banco
  const names = new Set<string>()
  const games = seedGames.map((game) => {
    if (game.name.length > 24) {
      throw new Error(`Nome com mais de 24 caracteres: "${game.name}"`)
    }
    if (names.has(game.name)) throw new Error(`Nome repetido: "${game.name}"`)
    names.add(game.name)
    return { ...game, levelData: levelsFor(game) }
  })

  // As imagens sobem antes de apagar o banco: se o upload falhar, os dados
  // atuais continuam lá. Rodar de novo sobrescreve os mesmos arquivos.
  console.log(
    `Gerando e enviando ${games.length * 2} imagens (${env.STORAGE_DRIVER})…`,
  )
  const images = new Map<string, { image: string; preview: string }>()
  for (const [index, game] of games.entries()) {
    images.set(game.name, await uploadImages(game, game.levelData[0]))
    console.log(
      `  ${String(index + 1).padStart(2)}/${games.length} ${game.name}`,
    )
  }

  await app.ready()
  await deleteMazeImages()
  await db.delete(mazes)
  await db.delete(users)

  const userIds = {} as Record<SeedUserKey, string>
  for (const [key, user] of Object.entries(seedUsers) as Array<
    [SeedUserKey, (typeof seedUsers)[SeedUserKey]]
  >) {
    const created = await usersService.createUser(app, {
      name: user.name,
      email: user.email,
      password,
    })
    const joinedAt = daysAgo(user.joinedDaysAgo, 0)
    await db
      .update(users)
      .set({ createdAt: joinedAt, updatedAt: joinedAt })
      .where(eq(users.id, created.id))
    userIds[key] = created.id
  }

  const attempts: Array<typeof playSessions.$inferInsert> = []
  for (const [index, game] of games.entries()) {
    const { image, preview } = images.get(game.name)!
    const maze = await mazesService.create(userIds[game.author], {
      name: game.name,
      image,
      preview,
      levels: game.levelData,
    })

    const createdAt = daysAgo(game.createdDaysAgo, index + 1)
    await db
      .update(mazes)
      .set({ createdAt, updatedAt: createdAt, executions: game.executions })
      .where(eq(mazes.id, maze.id))
    attempts.push(
      ...attemptsFor({
        mazeId: maze.id,
        createdAt,
        executions: game.executions,
        seed: index + 1,
      }),
    )
  }

  // Em lotes: um insert só com milhares de linhas passa do limite de
  // parâmetros do Postgres
  for (let i = 0; i < attempts.length; i += 1000) {
    await db.insert(playSessions).values(attempts.slice(i, i + 1000))
  }
  console.log(`Tentativas criadas: ${attempts.length}.`)

  console.log(
    `Seed finalizado: ${games.length} jogos de ${Object.keys(seedUsers).length} autores.`,
  )
  console.log(
    `Contas: ${Object.values(seedUsers)
      .map((user) => user.email)
      .join(', ')}`,
  )
  console.log(
    env.SEED_USER_PASSWORD
      ? 'Senha: a definida em SEED_USER_PASSWORD.'
      : `Senha: ${DEFAULT_PASSWORD} (defina SEED_USER_PASSWORD em produção).`,
  )

  await app.close()
  await pool.end()
}

main().catch(async (error) => {
  console.error('Erro ao rodar seed:', error)
  await app.close()
  await pool.end()
  process.exit(1)
})
