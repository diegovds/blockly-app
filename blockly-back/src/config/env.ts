import { z } from 'zod'

const envSchema = z
  .object({
    PORT: z.coerce.number().default(3333),
    DATABASE_URL: z.string(),
    JWT_SECRET_KEY: z.string(),
    BASE_URL: z.string(),
    STORAGE_DRIVER: z.enum(['local', 'firebase']).default('local'),
    FIREBASE_STORAGE_BUCKET: z.string().optional(),
    FIREBASE_SERVICE_ACCOUNT: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.STORAGE_DRIVER !== 'firebase') return

    if (!env.FIREBASE_STORAGE_BUCKET) {
      ctx.addIssue({
        code: 'custom',
        path: ['FIREBASE_STORAGE_BUCKET'],
        message:
          'FIREBASE_STORAGE_BUCKET e obrigatorio quando STORAGE_DRIVER=firebase',
      })
    }

    if (!env.FIREBASE_SERVICE_ACCOUNT) {
      ctx.addIssue({
        code: 'custom',
        path: ['FIREBASE_SERVICE_ACCOUNT'],
        message:
          'FIREBASE_SERVICE_ACCOUNT e obrigatorio quando STORAGE_DRIVER=firebase',
      })
    }
  })

export const env = envSchema.parse(process.env)
