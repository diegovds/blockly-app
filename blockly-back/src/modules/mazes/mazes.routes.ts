import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import z from 'zod'
import { authenticate } from '../../middlewares/authenticate.js'
import * as controller from './mazes.controller.js'
import {
  incrementExecutionsBodySchema,
  mazeIdParamSchema,
  mazeResponseSchema,
  paginatedMazesSchema,
  paginationQuerySchema,
  playSessionResponseSchema,
  searchQuerySchema,
  separatedSearchMazesSchema,
} from './mazes.schema.js'

export async function mazesRoutes(instance: FastifyInstance) {
  const app = instance.withTypeProvider<ZodTypeProvider>()

  app.get(
    '/mazes',
    {
      schema: {
        tags: ['Mazes'],
        security: [],
        summary: 'Listar todos os labirintos',
        querystring: paginationQuerySchema,
        response: { 200: paginatedMazesSchema },
      },
    },
    controller.listAll,
  )

  app.get(
    '/mazes/search',
    {
      schema: {
        tags: ['Mazes'],
        security: [],
        summary: 'Buscar labirintos por nome ou código',
        querystring: searchQuerySchema,
        response: { 200: separatedSearchMazesSchema },
      },
    },
    controller.search,
  )

  app.get(
    '/mazes/:id',
    {
      schema: {
        tags: ['Mazes'],
        security: [],
        summary: 'Buscar labirinto por ID',
        params: mazeIdParamSchema,
        response: {
          200: mazeResponseSchema,
          404: z.object({ message: z.string() }),
        },
      },
    },
    controller.getById,
  )

  app.post(
    '/mazes/:id/play-sessions',
    {
      schema: {
        tags: ['Mazes'],
        security: [],
        summary: 'Criar tentativa de jogo',
        params: mazeIdParamSchema,
        response: {
          201: playSessionResponseSchema,
          404: z.object({ message: z.string() }),
        },
      },
    },
    controller.createPlaySession,
  )

  app.post(
    '/mazes/:id/executions',
    {
      schema: {
        tags: ['Mazes'],
        security: [],
        summary: 'Registrar conclusão de labirinto',
        params: mazeIdParamSchema,
        body: incrementExecutionsBodySchema,
        response: {
          204: z.null().describe('Execução registrada'),
          400: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
    },
    controller.incrementExecutions,
  )

  app.post(
    '/mazes',
    {
      onRequest: [authenticate],
      schema: {
        tags: ['Mazes'],
        summary: 'Criar labirinto (multipart/form-data)',
        consumes: ['multipart/form-data'],
        response: {
          201: mazeResponseSchema,
          400: z.object({ message: z.string() }),
        },
      },
    },
    controller.create,
  )

  app.patch(
    '/mazes/:id',
    {
      onRequest: [authenticate],
      schema: {
        tags: ['Mazes'],
        summary: 'Atualizar labirinto (multipart/form-data)',
        consumes: ['multipart/form-data'],
        params: mazeIdParamSchema,
        response: {
          200: mazeResponseSchema,
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
    },
    controller.update,
  )

  app.delete(
    '/mazes/:id',
    {
      onRequest: [authenticate],
      schema: {
        tags: ['Mazes'],
        summary: 'Deletar labirinto',
        params: mazeIdParamSchema,
        response: {
          204: z.null().describe('Deletado com sucesso'),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
    },
    controller.remove,
  )
}
