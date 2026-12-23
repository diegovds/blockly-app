import '@fastify/jwt'

declare module '@fastify/jwt' {
  export interface FastifyJWT {
    // name: só para exibição (a navbar o usa quando o back não responde).
    // Tokens antigos não têm; quem precisa do nome atual busca no banco
    payload: { sub: string; name?: string }
    user: { sub: string; name?: string }
  }
}
