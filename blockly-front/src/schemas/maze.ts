import { z } from 'zod'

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

export const imageFileSchema = z
  .instanceof(File)
  .refine((file) => file.size > 0, 'Imagem obrigatória.')
  .refine((file) => file.type.startsWith('image/'), 'Formato inválido.')

export const createMazeSchema = z.object({
  name: z.string().trim().min(1, 'nome obrigatório'),
  image: imageFileSchema,
  preview: imageFileSchema,
  levels: mazeLevelsSchema,
})

export type CreateMazeInput = z.infer<typeof createMazeSchema>
