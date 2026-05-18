import z from 'zod'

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
