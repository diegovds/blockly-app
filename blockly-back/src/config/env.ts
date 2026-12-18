import { z } from 'zod'

const envSchema = z
  .object({
    PORT: z.coerce.number().default(3333),
    DATABASE_URL: z.string(),
    JWT_SECRET_KEY: z.string(),
    BASE_URL: z.string(),
    CORS_ORIGINS: z
      .string()
      .default('http://localhost:3000')
      .transform((origins) =>
        origins
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean),
      ),
    STORAGE_DRIVER: z.enum(['local', 'cloudinary']).default('local'),
    CLOUDINARY_CLOUD_NAME: z.string().optional(),
    CLOUDINARY_API_KEY: z.string().optional(),
    CLOUDINARY_API_SECRET: z.string().optional(),
    // Senha dos usuários criados pelo seed. Em produção, defina uma forte
    SEED_USER_PASSWORD: z.string().min(8).optional(),
  })
  .superRefine((env, ctx) => {
    if (env.STORAGE_DRIVER !== 'cloudinary') return

    if (!env.CLOUDINARY_CLOUD_NAME) {
      ctx.addIssue({
        code: 'custom',
        path: ['CLOUDINARY_CLOUD_NAME'],
        message:
          'CLOUDINARY_CLOUD_NAME e obrigatorio quando STORAGE_DRIVER=cloudinary',
      })
    }

    if (!env.CLOUDINARY_API_KEY) {
      ctx.addIssue({
        code: 'custom',
        path: ['CLOUDINARY_API_KEY'],
        message:
          'CLOUDINARY_API_KEY e obrigatorio quando STORAGE_DRIVER=cloudinary',
      })
    }

    if (!env.CLOUDINARY_API_SECRET) {
      ctx.addIssue({
        code: 'custom',
        path: ['CLOUDINARY_API_SECRET'],
        message:
          'CLOUDINARY_API_SECRET e obrigatorio quando STORAGE_DRIVER=cloudinary',
      })
    }
  })

export const env = envSchema.parse(process.env)
