import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify'
import type {
  CreateUserInput,
  LoginInput,
  UpdateUserInput,
} from './users.schema.js'
import * as service from './users.service.js'

type PaginationQuery = {
  page: number
  limit: number
}

export async function login(
  this: FastifyInstance,
  request: FastifyRequest<{ Body: LoginInput }>,
  reply: FastifyReply,
) {
  const result = await service.login(this, request.body)
  return reply.send(result)
}

export async function createUser(
  this: FastifyInstance,
  request: FastifyRequest<{ Body: CreateUserInput }>,
  reply: FastifyReply,
) {
  const user = await service.createUser(this, request.body)
  return reply.status(201).send(user)
}

export async function getProfile(
  request: FastifyRequest<{ Querystring: PaginationQuery }>,
  reply: FastifyReply,
) {
  const user = await service.getProfile(request.user.sub, request.query)
  return reply.send(user)
}

export async function getStats(request: FastifyRequest, reply: FastifyReply) {
  const stats = await service.getStats(request.user.sub)
  return reply.send(stats)
}

export async function updateUser(
  this: FastifyInstance,
  request: FastifyRequest<{ Body: UpdateUserInput }>,
  reply: FastifyReply,
) {
  const user = await service.updateUser(this, request.user.sub, request.body)
  return reply.send(user)
}

export async function deleteUser(request: FastifyRequest, reply: FastifyReply) {
  await service.deleteUser(request.user.sub)
  return reply.status(204).send()
}
