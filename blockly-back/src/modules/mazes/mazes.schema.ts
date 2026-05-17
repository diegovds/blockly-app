import z from 'zod'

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
})
