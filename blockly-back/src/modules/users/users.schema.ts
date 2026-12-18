import z from 'zod'

export const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.email(),
  password: z.string().min(6),
})

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
})

export const updateUserSchema = z
  .object({
    name: z.string().min(2).optional(),
    email: z.email().optional(),
    currentPassword: z.string().min(6).optional(),
    newPassword: z.string().min(6).optional(),
  })
  .refine(
    (data) => {
      if (data.newPassword && !data.currentPassword) return false
      if (data.currentPassword && !data.newPassword) return false
      return true
    },
    { message: 'currentPassword e newPassword devem ser informados juntos' },
  )

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
})

export const paginationMetaSchema = z.object({
  page: z.number(),
  limit: z.number(),
  totalCategories: z.number(),
  totalPages: z.number(),
})

export const mazeResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  image: z.string(),
  imageUrl: z.string(),
  preview: z.string(),
  previewUrl: z.string(),
  levels: z.unknown(),
  code: z.string(),
  executions: z.number(),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const userResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  mazes: z.array(mazeResponseSchema),
  meta: paginationMetaSchema,
})

const completionRateSchema = z
  .number()
  .nullable()
  .describe('Conclusões ÷ tentativas, de 0 a 1; null sem tentativas')

export const statsResponseSchema = z.object({
  totals: z.object({
    mazes: z.number(),
    completions: z
      .number()
      .describe('Soma do contador de jogadas concluídas dos jogos'),
    attempts: z
      .number()
      .describe('Vezes que alguém abriu a tela de jogar de um dos jogos'),
    completionRate: completionRateSchema,
  }),
  daily: z
    .array(z.object({ date: z.string(), completions: z.number() }))
    .describe(
      'Jogadas concluídas por dia, nos últimos 30 dias (horário de Brasília)',
    ),
  topMazes: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        code: z.string(),
        previewUrl: z.string(),
        completions: z.number(),
        attempts: z.number(),
        completionRate: completionRateSchema,
      }),
    )
    .describe('Os jogos mais jogados, do mais para o menos jogado'),
})

export const tokenResponseSchema = z.object({
  token: z.string(),
})

export type CreateUserInput = z.infer<typeof createUserSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type StatsResponse = z.infer<typeof statsResponseSchema>
export type LoginInput = z.infer<typeof loginSchema>
