import type { FastifyInstance } from 'fastify'
import { AppError } from '../../utils/app-error.js'
import { fileUrl } from '../../utils/upload.js'
import * as repository from './users.repository.js'
import type {
  CreateUserInput,
  LoginInput,
  UpdateUserInput,
} from './users.schema.js'

type PaginationInput = {
  page: number
  limit: number
}

const defaultPagination: PaginationInput = {
  page: 1,
  limit: 10,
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

function withImageUrl<T extends { image: string; preview: string }>(maze: T) {
  return {
    ...maze,
    imageUrl: fileUrl(maze.image),
    previewUrl: fileUrl(maze.preview),
  }
}

export async function login(app: FastifyInstance, data: LoginInput) {
  const user = await repository.findUserByEmail(data.email)
  if (!user) throw new AppError(401, 'Email ou senha inválidos')

  const valid = await app.bcrypt.compare(data.password, user.password)
  if (!valid) throw new AppError(401, 'Email ou senha inválidos')

  const token = app.jwt.sign({ sub: user.id }, { expiresIn: '7d' })
  return { token }
}

export async function getProfile(id: string, input = defaultPagination) {
  const [user, total] = await Promise.all([
    repository.findUserByIdWithMazes(id, pagination(input)),
    repository.countMazesByUserId(id),
  ])
  if (!user) throw new AppError(404, 'Usuário não encontrado')
  return {
    ...user,
    mazes: user.mazes.map(withImageUrl),
    meta: meta(input, total),
  }
}

export async function createUser(app: FastifyInstance, data: CreateUserInput) {
  const existing = await repository.findUserByEmail(data.email)
  if (existing) throw new AppError(409, 'Email já cadastrado')

  const hashedPassword = await app.bcrypt.hash(data.password)
  const user = await repository.createUser({
    ...data,
    password: hashedPassword,
  })
  const result = await repository.findUserByIdWithMazes(user.id)
  return { ...result!, mazes: [], meta: meta(defaultPagination, 0) }
}

export async function updateUser(
  app: FastifyInstance,
  id: string,
  data: UpdateUserInput,
) {
  if (data.email) {
    const existing = await repository.findUserByEmail(data.email)
    if (existing && existing.id !== id)
      throw new AppError(409, 'Email já cadastrado')
  }

  const updateData: Record<string, unknown> = {}
  if (data.name) updateData.name = data.name
  if (data.email) updateData.email = data.email

  if (data.currentPassword && data.newPassword) {
    const current = await repository.findUserById(id)
    if (!current) throw new AppError(404, 'Usuário não encontrado')

    const valid = await app.bcrypt.compare(
      data.currentPassword,
      current.password,
    )
    if (!valid) throw new AppError(401, 'Senha atual incorreta')

    updateData.password = await app.bcrypt.hash(data.newPassword)
  }

  const user = await repository.updateUser(id, updateData)
  if (!user) throw new AppError(404, 'Usuário não encontrado')

  const result = await repository.findUserByIdWithMazes(id)
  return {
    ...result!,
    mazes: result!.mazes.map(withImageUrl),
    meta: meta(defaultPagination, result!.mazes.length),
  }
}

export async function deleteUser(id: string) {
  const user = await repository.deleteUser(id)
  if (!user) throw new AppError(404, 'Usuário não encontrado')
}
