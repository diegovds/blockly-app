import z from 'zod'

const LEVEL_WIDTH = 14
const LEVEL_HEIGHT = 12

export const mazeCellSchema = z.union([
  z.literal(0),
  z.literal(1),
  z.literal(2),
  z.literal(3),
])

export const mazeLevelSchema = z
  .array(z.array(mazeCellSchema).length(LEVEL_WIDTH))
  .length(LEVEL_HEIGHT)
  .superRefine((level, ctx) => {
    const cells = level.flat()
    const paths = cells.filter((cell) => cell === 1).length
    const starts = cells.filter((cell) => cell === 2).length
    const finishes = cells.filter((cell) => cell === 3).length

    if (paths < 1) {
      ctx.addIssue({
        code: 'custom',
        message: 'Cada nível precisa de pelo menos um caminho.',
      })
    }

    if (starts !== 1) {
      ctx.addIssue({
        code: 'custom',
        message: 'Cada nível precisa de exatamente um início.',
      })
    }

    if (finishes !== 1) {
      ctx.addIssue({
        code: 'custom',
        message: 'Cada nível precisa de exatamente um fim.',
      })
    }
  })

export const mazeLevelsSchema = z.array(mazeLevelSchema).min(1)

export const createMazeMultipartSchema = z.object({
  name: z.string().trim().min(1),
  image: z.string().min(1),
  preview: z.string().min(1),
  levels: mazeLevelsSchema,
})

export const updateMazeMultipartSchema = z.object({
  name: z.string().trim().min(1).optional(),
  levels: mazeLevelsSchema.optional(),
  executions: z.number().int().min(0).optional(),
  newImage: z.string().min(1).optional(),
  newPreview: z.string().min(1).optional(),
})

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
  userId: z.string(),
  executions: z.number(),
  code: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
  user: z.object({ name: z.string() }).optional(),
})

export const mazeListItemSchema = z.object({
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
  user: z.object({ name: z.string() }),
})

export const mazeIdParamSchema = z.object({
  id: z.string().uuid(),
})

export const playSessionResponseSchema = z.object({
  playToken: z.string(),
  expiresAt: z.date(),
})

export const incrementExecutionsBodySchema = z.object({
  playToken: z.string().min(1),
})

export const searchQuerySchema = z.object({
  q: z.string().min(1),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  codePage: z.coerce.number().int().min(1).optional(),
  namePage: z.coerce.number().int().min(1).optional(),
  codeLimit: z.coerce.number().int().min(1).max(100).optional(),
  nameLimit: z.coerce.number().int().min(1).max(100).optional(),
})

export const paginatedMazesSchema = z.object({
  data: z.array(mazeListItemSchema),
  meta: paginationMetaSchema,
})

export const separatedSearchMazesSchema = z.object({
  code: paginatedMazesSchema,
  name: paginatedMazesSchema,
})
