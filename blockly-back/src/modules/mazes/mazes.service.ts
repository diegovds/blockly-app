import { randomBytes } from 'crypto'
import * as repository from './mazes.repository.js'
import { AppError } from '../../utils/app-error.js'
import { deleteFile } from '../../utils/upload.js'
import { env } from '../../config/env.js'

function imageUrl(filename: string) {
  return `${env.BASE_URL}/uploads/${filename}`
}

function withUrl<T extends { image: string; preview: string }>(maze: T) {
  return {
    ...maze,
    imageUrl: imageUrl(maze.image),
    previewUrl: imageUrl(maze.preview),
  }
}

async function generateUniqueCode(): Promise<string> {
  let code: string
  do {
    code = randomBytes(3).toString('hex')
  } while (await repository.findByCode(code))
  return code
}

export async function listAll() {
  const result = await repository.findAll()
  return result.map(withUrl)
}

export async function searchMazes(query: string) {
  const result = await repository.search(query)
  return result.map(withUrl)
}

export async function getById(id: string) {
  const maze = await repository.findById(id)
  if (!maze) throw new AppError(404, 'Labirinto não encontrado')
  return withUrl(maze)
}

export async function create(
  userId: string,
  data: {
    name: string
    image: string
    preview: string
    levels: unknown
  },
) {
  const code = await generateUniqueCode()
  const maze = await repository.create({ ...data, userId, code })
  return withUrl(maze)
}

export async function update(
  id: string,
  userId: string,
  data: {
    name?: string
    newImage?: string
    newPreview?: string
    levels?: unknown
    executions?: number
  },
) {
  const existing = await repository.findById(id)
  if (!existing) throw new AppError(404, 'Labirinto não encontrado')
  if (existing.userId !== userId) throw new AppError(403, 'Sem permissão')

  const updateData: Parameters<typeof repository.update>[2] = {}
  if (data.name) updateData.name = data.name
  if (data.levels) updateData.levels = data.levels
  if (data.executions !== undefined) updateData.executions = data.executions
  if (data.newImage) {
    updateData.image = data.newImage
    await deleteFile(existing.image)
  }
  if (data.newPreview) {
    updateData.preview = data.newPreview
    if (existing.preview) await deleteFile(existing.preview)
  }

  const maze = await repository.update(id, userId, updateData)
  if (!maze) throw new AppError(404, 'Labirinto não encontrado')
  return withUrl(maze)
}

export async function remove(id: string, userId: string) {
  const existing = await repository.findById(id)
  if (!existing) throw new AppError(404, 'Labirinto não encontrado')
  if (existing.userId !== userId) throw new AppError(403, 'Sem permissão')

  const maze = await repository.remove(id, userId)
  if (!maze) throw new AppError(404, 'Labirinto não encontrado')
  await deleteFile(maze.image)
  if (maze.preview) await deleteFile(maze.preview)
}
