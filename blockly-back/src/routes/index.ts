import { FastifyInstance } from 'fastify'
import z from 'zod'
import { env } from '../config/env.js'
import { usersRoutes } from '../modules/users/users.routes.js'
import { mazesRoutes } from '../modules/mazes/mazes.routes.js'

export async function routes(app: FastifyInstance) {
  app.get(
    '/',
    {
      schema: {
        tags: ['Default'],
        security: [],
        summary: 'Página inicial da API',
        response: {
          200: z.object({ api: z.string() }),
        },
      },
    },
    async (_request, reply) => {
      reply.send({
        api: `Go to ${env.BASE_URL}/docs to see the documentation.`,
      })
    },
  )

  app.register(usersRoutes)
  app.register(mazesRoutes)
}
