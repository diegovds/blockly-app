import fastifyCors from '@fastify/cors'
import fastifyJwt from '@fastify/jwt'
import fastifyMultipart from '@fastify/multipart'
import fastifyStatic from '@fastify/static'
import fastifySwagger from '@fastify/swagger'
import fastifySwaggerUi from '@fastify/swagger-ui'
import fastify from 'fastify'
import fastifyBcrypt from 'fastify-bcrypt'
import {
  jsonSchemaTransform,
  serializerCompiler,
  validatorCompiler,
  ZodTypeProvider,
} from 'fastify-type-provider-zod'
import { env } from './config/env.js'
import { routes } from './routes/index.js'
import { AppError } from './utils/app-error.js'
import {
  ensureUploadsDir,
  getUploadsDir,
  isLocalStorage,
} from './utils/upload.js'

const app = fastify().withTypeProvider<ZodTypeProvider>()

app.setSerializerCompiler(serializerCompiler)
app.setValidatorCompiler(validatorCompiler)

// Toda resposta de erro traz { message } em português, pronta para a tela.
// O texto técnico (Zod, Fastify, banco) fica só no log
app.setErrorHandler((error, _request, reply) => {
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({ message: error.message })
  }
  if (error instanceof Error && 'validation' in error) {
    return reply
      .status(400)
      .send({ message: 'Dados inválidos. Confira os campos e tente de novo.' })
  }
  // Erros do próprio Fastify com status 4xx (arquivo grande, JSON malformado)
  const statusCode =
    error instanceof Error && 'statusCode' in error
      ? Number(error.statusCode)
      : 500
  if (statusCode === 413) {
    return reply
      .status(413)
      .send({ message: 'O arquivo enviado é grande demais.' })
  }
  if (statusCode >= 400 && statusCode < 500) {
    return reply.status(statusCode).send({ message: 'Requisição inválida.' })
  }
  console.error(error)
  reply.status(500).send({ message: 'Erro interno do servidor.' })
})

app.register(fastifyCors, {
  origin(origin, callback) {
    if (!origin || env.CORS_ORIGINS.includes(origin)) {
      callback(null, true)
      return
    }

    callback(new Error('Not allowed by CORS'), false)
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
})

app.register(fastifyBcrypt, { saltWorkFactor: 10 })
app.register(fastifyJwt, { secret: env.JWT_SECRET_KEY })

app.register(fastifyMultipart, {
  limits: { fileSize: 5 * 1024 * 1024 },
})

ensureUploadsDir()
if (isLocalStorage()) {
  app.register(fastifyStatic, {
    root: getUploadsDir(),
    prefix: '/uploads/',
  })
}

app.register(fastifySwagger, {
  openapi: {
    info: {
      title: 'Blockly Maze API',
      version: '2.0.0',
      description: 'API da plataforma My Blockly Maze',
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  transform: jsonSchemaTransform,
})

app.register(fastifySwaggerUi, { routePrefix: '/docs' })
app.register(routes)

export { app }
