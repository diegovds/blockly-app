import { randomBytes } from 'crypto'
import * as repository from './mazes.repository.js'
import { AppError } from '../../utils/app-error.js'
import { deleteFile, fileUrl } from '../../utils/upload.js'

function withUrl<T extends { image: string; preview: string }>(maze: T) {
  return {
    ...maze,
    imageUrl: fileUrl(maze.image),
    previewUrl: fileUrl(maze.preview),
  }
}

export type PaginationInput = {
  page: number
  limit: number
}

function pagination(input: PaginationInput) {
  return {
    limit: input.limit,
    offset: (input.page - 1) * input.limit,
  }
}

function meta(input: PaginationInput, total: number) {
  return {
    page: input.page,
    limit: input.limit,
    totalCategories: total,
    totalPages: Math.ceil(total / input.limit),
  }
}

async function generateUniqueCode(): Promise<string> {
  let code: string
  do {
    code = randomBytes(3).toString('hex')
  } while (await repository.findByCode(code))
  return code
}

export async function listAll(input: PaginationInput) {
  const [result, total] = await Promise.all([
    repository.findAll(pagination(input)),
    repository.countAll(),
  ])

  return {
    data: result.map(withUrl),
    meta: meta(input, total),
  }
}

export async function searchMazes(query: string, input: PaginationInput) {
  const [result, total] = await Promise.all([
    repository.search(query, pagination(input)),
    repository.countSearch(query),
  ])

  return {
    data: result.map(withUrl),
    meta: meta(input, total),
  }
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
