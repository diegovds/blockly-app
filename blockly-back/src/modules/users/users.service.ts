import type { FastifyInstance } from 'fastify'
import { AppError } from '../../utils/app-error.js'
import { fileUrl } from '../../utils/upload.js'
import * as repository from './users.repository.js'
import type {
  CreateUserInput,
  LoginInput,
  StatsResponse,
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
  if (!user) throw new AppError(401, 'E-mail ou senha inválidos.')

  const valid = await app.bcrypt.compare(data.password, user.password)
  if (!valid) throw new AppError(401, 'E-mail ou senha inválidos.')

  const token = app.jwt.sign(
    { sub: user.id, name: user.name },
    { expiresIn: '7d' },
  )
  return { token }
}

export async function getProfile(id: string, input = defaultPagination) {
  const [user, total] = await Promise.all([
    repository.findUserByIdWithMazes(id, pagination(input)),
    repository.countMazesByUserId(id),
  ])
  if (!user) throw new AppError(404, 'Usuário não encontrado.')
  return {
    ...user,
    mazes: user.mazes.map(withImageUrl),
    meta: meta(input, total),
  }
}

const STATS_DAYS = 30
const STATS_TOP_MAZES = 5

const rate = (completed: number, attempts: number) =>
  attempts > 0 ? completed / attempts : null

/** Os `days` dias até hoje no fuso do painel, do mais antigo ao de hoje */
function lastDays(days: number) {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: repository.STATS_TIME_ZONE,
  }).format(new Date())
  const end = new Date(`${today}T00:00:00Z`)
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(end)
    date.setUTCDate(end.getUTCDate() - (days - 1 - i))
    return date.toISOString().slice(0, 10)
  })
}

export async function getStats(userId: string): Promise<StatsResponse> {
  const [mazeTotals, attemptTotals, daily, topMazes] = await Promise.all([
    repository.getMazeTotals(userId),
    repository.getAttemptTotals(userId),
    repository.getDailyCompletions(userId, STATS_DAYS),
    repository.getTopMazes(userId, STATS_TOP_MAZES),
  ])

  // Dias sem jogadas entram com zero, para a linha não pular datas
  const byDay = new Map(daily.map((row) => [row.date, row.completions]))

  return {
    totals: {
      mazes: mazeTotals.mazes,
      completions: mazeTotals.completions,
      attempts: attemptTotals.attempts,
      completionRate: rate(attemptTotals.completed, attemptTotals.attempts),
    },
    daily: lastDays(STATS_DAYS).map((date) => ({
      date,
      completions: byDay.get(date) ?? 0,
    })),
    topMazes: topMazes.map(({ completed, preview, ...maze }) => ({
      ...maze,
      previewUrl: fileUrl(preview),
      completionRate: rate(completed, maze.attempts),
    })),
  }
}

export async function createUser(app: FastifyInstance, data: CreateUserInput) {
  const existing = await repository.findUserByEmail(data.email)
  if (existing)
    throw new AppError(409, 'Este e-mail já tem uma conta. Entre com ele.')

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
      throw new AppError(409, 'Este e-mail já tem uma conta. Entre com ele.')
  }

  const updateData: Record<string, unknown> = {}
  if (data.name) updateData.name = data.name
  if (data.email) updateData.email = data.email

  if (data.currentPassword && data.newPassword) {
    const current = await repository.findUserById(id)
    if (!current) throw new AppError(404, 'Usuário não encontrado.')

    const valid = await app.bcrypt.compare(
      data.currentPassword,
      current.password,
    )
    if (!valid) throw new AppError(401, 'A senha atual está incorreta.')

    updateData.password = await app.bcrypt.hash(data.newPassword)
  }

  const user = await repository.updateUser(id, updateData)
  if (!user) throw new AppError(404, 'Usuário não encontrado.')

  const result = await repository.findUserByIdWithMazes(id)
  return {
    ...result!,
    mazes: result!.mazes.map(withImageUrl),
    meta: meta(defaultPagination, result!.mazes.length),
  }
}

export async function deleteUser(id: string) {
  const user = await repository.deleteUser(id)
  if (!user) throw new AppError(404, 'Usuário não encontrado.')
}
