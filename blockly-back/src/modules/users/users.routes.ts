import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import z from 'zod'
import { authenticate } from '../../middlewares/authenticate.js'
import * as controller from './users.controller.js'
import {
  createUserSchema,
  loginSchema,
  paginationQuerySchema,
  statsResponseSchema,
  tokenResponseSchema,
  updateUserSchema,
  userResponseSchema,
} from './users.schema.js'

export async function usersRoutes(instance: FastifyInstance) {
  const app = instance.withTypeProvider<ZodTypeProvider>()

  app.post(
    '/users',
    {
      schema: {
        tags: ['Users'],
        security: [],
        summary: 'Criar conta',
        body: createUserSchema,
        response: {
          201: userResponseSchema,
          409: z.object({ message: z.string() }),
        },
      },
    },
    controller.createUser,
  )

  app.post(
    '/users/login',
    {
      schema: {
        tags: ['Users'],
        security: [],
        summary: 'Login',
        body: loginSchema,
        response: {
          200: tokenResponseSchema,
          401: z.object({ message: z.string() }),
        },
      },
    },
    controller.login,
  )

  app.get(
    '/users',
    {
      onRequest: [authenticate],
      schema: {
        tags: ['Users'],
        summary: 'Perfil do usuário com seus labirintos',
        querystring: paginationQuerySchema,
        response: {
          200: userResponseSchema,
          404: z.object({ message: z.string() }),
        },
      },
    },
    controller.getProfile,
  )

  app.get(
    '/users/stats',
    {
      onRequest: [authenticate],
      schema: {
        tags: ['Users'],
        summary: 'Estatísticas dos jogos do usuário',
        response: { 200: statsResponseSchema },
      },
    },
    controller.getStats,
  )

  app.patch(
    '/users',
    {
      onRequest: [authenticate],
      schema: {
        tags: ['Users'],
        summary: 'Atualizar perfil',
        body: updateUserSchema,
        response: {
          200: userResponseSchema,
          404: z.object({ message: z.string() }),
          409: z.object({ message: z.string() }),
        },
      },
    },
    controller.updateUser,
  )

  app.delete(
    '/users',
    {
      onRequest: [authenticate],
      schema: {
        tags: ['Users'],
        summary: 'Deletar conta',
        response: {
          204: z.null().describe('Conta deletada'),
          404: z.object({ message: z.string() }),
        },
      },
    },
    controller.deleteUser,
  )
}
