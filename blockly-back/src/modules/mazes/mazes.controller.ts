import type { FastifyReply, FastifyRequest } from 'fastify'
import type { z } from 'zod'
import * as service from './mazes.service.js'
import { saveFile } from '../../utils/upload.js'
import { AppError } from '../../utils/app-error.js'
import {
  createMazeMultipartSchema,
  incrementExecutionsBodySchema,
  updateMazeMultipartSchema,
} from './mazes.schema.js'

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

export async function createPlaySession(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const playSession = await service.createPlaySession(request.params.id)
  return reply.status(201).send(playSession)
}

export async function create(request: FastifyRequest, reply: FastifyReply) {
  const { data, files } = await readMultipart(request)

  if (!files.image) throw new AppError(400, 'Escolha uma imagem de fundo.')
  if (!files.preview)
    throw new AppError(400, 'A prévia do jogo não foi enviada. Salve de novo.')
  if (!data.name) throw new AppError(400, 'Informe um nome.')
  if (!data.levels) throw new AppError(400, 'Adicione pelo menos um nível.')

  const parsed = createMazeMultipartSchema.safeParse({
    name: data.name,
    image: files.image,
    preview: files.preview,
    levels: parseJson(data.levels),
  })

  if (!parsed.success) {
    throw new AppError(400, mazeValidationMessage(parsed.error))
  }

  const maze = await service.create(request.user.sub, parsed.data)
  return reply.status(201).send(maze)
}

export async function update(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  const { data, files } = await readMultipart(request)

  const parsed = updateMazeMultipartSchema.safeParse({
    name: data.name,
    levels: data.levels ? parseJson(data.levels) : undefined,
    executions: data.executions ? parseInt(data.executions) : undefined,
    newImage: files.image,
    newPreview: files.preview,
  })

  if (!parsed.success) {
    throw new AppError(400, mazeValidationMessage(parsed.error))
  }

  const maze = await service.update(
    request.params.id,
    request.user.sub,
    parsed.data,
  )
  return reply.send(maze)
}

export async function incrementExecutions(
  request: FastifyRequest<{
    Params: { id: string }
    Body: { playToken: string }
  }>,
  reply: FastifyReply,
) {
  const parsed = incrementExecutionsBodySchema.safeParse(request.body)
  if (!parsed.success)
    throw new AppError(
      400,
      'Partida inválida. Recarregue a página e jogue de novo.',
    )

  await service.incrementExecutions(request.params.id, parsed.data.playToken)
  return reply.status(204).send()
}

export async function remove(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) {
  await service.remove(request.params.id, request.user.sub)
  return reply.status(204).send()
}

/**
 * Mensagem para o usuário a partir do primeiro erro de validação.
 * Só repassa as mensagens escritas para ele (nome, lista de níveis e as
 * regras de cada nível); erros de formato, que o front nunca gera, ficam
 * na mensagem genérica.
 */
function mazeValidationMessage(error: z.ZodError) {
  const issue = error.issues[0]
  const [field, levelIndex] = issue?.path ?? []

  // too_small: nome vazio ou lista sem níveis, os dois com mensagem própria.
  // Outros códigos (tipo errado, JSON inválido) caem na mensagem genérica
  if (
    (field === 'name' || field === 'levels') &&
    issue.path.length === 1 &&
    issue.code === 'too_small'
  ) {
    return issue.message
  }
  if (
    field === 'levels' &&
    typeof levelIndex === 'number' &&
    issue.path.length === 2 &&
    issue.code === 'custom'
  ) {
    return `Nível ${levelIndex + 1}: ${issue.message}`
  }

  return 'Dados do jogo inválidos.'
}

function parseJson(value: string) {
  try {
    return JSON.parse(value)
  } catch {
    return undefined
  }
}
