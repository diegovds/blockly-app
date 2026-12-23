import type { FastifyReply, FastifyRequest } from 'fastify'
import { userExists } from '../modules/users/users.repository.js'

const UNAUTHORIZED = {
  message: 'Sua sessão expirou. Entre de novo para continuar.',
}

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply,
) {
  try {
    await request.jwtVerify()
  } catch {
    return reply.status(401).send(UNAUTHORIZED)
  }

  // Assinatura válida não basta: o usuário pode ter excluído a conta ou o
  // banco pode ter sido recriado pelo seed. Sem essa conferência, um token
  // antigo chegaria às rotas com um user_id que não existe (e o insert de
  // um jogo daria erro de chave estrangeira, 500)
  if (!(await userExists(request.user.sub))) {
    return reply.status(401).send(UNAUTHORIZED)
  }
}
