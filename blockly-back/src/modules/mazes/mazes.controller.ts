import type { FastifyReply, FastifyRequest } from 'fastify'
import * as service from './mazes.service.js'
import { saveFile } from '../../utils/upload.js'
import { AppError } from '../../utils/app-error.js'

export async function listAll(_request: FastifyRequest, reply: FastifyReply) {
  const mazes = await service.listAll()
  return reply.send(mazes)
}

export async function search(
  request: FastifyRequest<{ Querystring: { q: string } }>,
  reply: FastifyReply,
) {
  const mazes = await service.searchMazes(request.query.q)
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
  const parts = request.parts()
  const data: Record<string, string> = {}
  let imageFilename: string | null = null

  for await (const part of parts) {
    if (part.type === 'file') {
      imageFilename = await saveFile(part)
    } else {
      data[part.fieldname] = part.value as string
    }
  }

  if (!imageFilename) throw new AppError(400, 'Imagem obrigatória')
  if (!data.name) throw new AppError(400, 'Nome obrigatório')
  if (!data.levels) throw new AppError(400, 'Levels obrigatório')

  const levels = JSON.parse(data.levels)
  const maze = await service.create(request.user.sub, {
    name: data.name,
    image: imageFilename,
    levels,
  })
  return reply.status(201).send(maze)
}

export async function update(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const parts = request.parts()
  const data: Record<string, string> = {}
  let newImage: string | undefined

  for await (const part of parts) {
    if (part.type === 'file') {
      newImage = await saveFile(part)
    } else {
      data[part.fieldname] = part.value as string
    }
  }

  const maze = await service.update(request.params.id, request.user.sub, {
    name: data.name,
    levels: data.levels ? JSON.parse(data.levels) : undefined,
    executions: data.executions ? parseInt(data.executions) : undefined,
    newImage,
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
