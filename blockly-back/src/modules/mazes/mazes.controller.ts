import type { FastifyReply, FastifyRequest } from 'fastify'
import * as service from './mazes.service.js'
import { saveFile } from '../../utils/upload.js'
import { AppError } from '../../utils/app-error.js'

async function readMultipart(request: FastifyRequest) {
  const data: Record<string, string> = {}
  const fileUploads: Record<string, Promise<string>> = {}

  for await (const part of request.parts()) {
    if (part.type === 'file') {
      fileUploads[part.fieldname] = saveFile(part)
    } else {
      data[part.fieldname] = part.value as string
    }
  }

  const files = Object.fromEntries(
    await Promise.all(
      Object.entries(fileUploads).map(async ([fieldname, upload]) => [
        fieldname,
        await upload,
      ]),
    ),
  )

  return { data, files }
}

type PaginationQuery = {
  page: number
  limit: number
}

type SearchQuery = PaginationQuery & {
  q: string
  codePage?: number
  namePage?: number
  codeLimit?: number
  nameLimit?: number
}

export async function listAll(
  request: FastifyRequest<{ Querystring: PaginationQuery }>,
  reply: FastifyReply,
) {
  const mazes = await service.listAll(request.query)
  return reply.send(mazes)
}

export async function search(
  request: FastifyRequest<{ Querystring: SearchQuery }>,
  reply: FastifyReply,
) {
  const mazes = await service.searchMazes(request.query.q, request.query)
  return reply.send(mazes)
}

export async function getById(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const maze = await service.getById(request.params.id)
  return reply.send(maze)
}

export async function create(request: FastifyRequest, reply: FastifyReply) {
  const { data, files } = await readMultipart(request)

  if (!files.image) throw new AppError(400, 'Imagem obrigatória')
  if (!files.preview) throw new AppError(400, 'Preview obrigatório')
  if (!data.name) throw new AppError(400, 'Nome obrigatório')
  if (!data.levels) throw new AppError(400, 'Levels obrigatório')

  const maze = await service.create(request.user.sub, {
    name: data.name,
    image: files.image,
    preview: files.preview,
    levels: JSON.parse(data.levels),
  })
  return reply.status(201).send(maze)
}

export async function update(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const { data, files } = await readMultipart(request)

  const maze = await service.update(request.params.id, request.user.sub, {
    name: data.name,
    levels: data.levels ? JSON.parse(data.levels) : undefined,
    executions: data.executions ? parseInt(data.executions) : undefined,
    newImage: files.image,
    newPreview: files.preview,
  })
  return reply.send(maze)
}

export async function remove(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  await service.remove(request.params.id, request.user.sub)
  return reply.status(204).send()
}
