import { count, desc, eq, sql } from 'drizzle-orm'
import { db } from '../../db/client.js'
import { mazes, playSessions, users } from '../../db/schema/index.js'
import type { CreateUserInput } from './users.schema.js'

export async function findUserById(id: string) {
  const result = await db.select().from(users).where(eq(users.id, id))
  return result[0] ?? null
}

/** Só confere se o usuário existe, sem trazer a linha (usado a cada requisição autenticada) */
export async function userExists(id: string) {
  const result = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, id))
    .limit(1)
  return result.length > 0
}

export async function findUserByIdWithMazes(
  id: string,
  pagination = { limit: 10, offset: 0 },
) {
  const result = await db.query.users.findFirst({
    where: eq(users.id, id),
    with: {
      mazes: {
        orderBy: (m, { desc }) => [desc(m.createdAt)],
        limit: pagination.limit,
        offset: pagination.offset,
      },
    },
  })
  return result ?? null
}

export async function countMazesByUserId(userId: string) {
  const result = await db
    .select({ total: count() })
    .from(mazes)
    .where(eq(mazes.userId, userId))

  return result[0]?.total ?? 0
}

/** Fuso das datas do gráfico do painel */
export const STATS_TIME_ZONE = 'America/Sao_Paulo'

export async function getMazeTotals(userId: string) {
  const [result] = await db
    .select({
      mazes: count(),
      completions: sql<number>`coalesce(sum(${mazes.executions}), 0)::int`,
    })
    .from(mazes)
    .where(eq(mazes.userId, userId))
  return result ?? { mazes: 0, completions: 0 }
}

/** Tentativas (sessões abertas) e as que terminaram, em todos os jogos */
export async function getAttemptTotals(userId: string) {
  const [result] = await db
    .select({ attempts: count(), completed: count(playSessions.usedAt) })
    .from(playSessions)
    .innerJoin(mazes, eq(playSessions.mazeId, mazes.id))
    .where(eq(mazes.userId, userId))
  return result ?? { attempts: 0, completed: 0 }
}

/** Jogadas concluídas por dia (YYYY-MM-DD no fuso do painel) desde o
 *  começo do dia, `days - 1` dias atrás. Dias sem jogadas não vêm. */
export async function getDailyCompletions(userId: string, days: number) {
  // Fuso e dias são constantes do código, não entrada do usuário: vão no SQL
  // direto. Como parâmetro, o to_char do select e o do group by recebem
  // placeholders diferentes e o Postgres não os vê como a mesma expressão
  const tz = sql.raw(`'${STATS_TIME_ZONE}'`)
  const back = sql.raw(String(Math.trunc(days) - 1))
  const day = sql<string>`to_char(${playSessions.usedAt} at time zone ${tz}, 'YYYY-MM-DD')`
  const since = sql`(date_trunc('day', now() at time zone ${tz}) - interval '1 day' * ${back}) at time zone ${tz}`

  return db
    .select({ date: day, completions: count() })
    .from(playSessions)
    .innerJoin(mazes, eq(playSessions.mazeId, mazes.id))
    .where(
      sql`${mazes.userId} = ${userId} and ${playSessions.usedAt} >= ${since}`,
    )
    .groupBy(day)
    .orderBy(day)
}

export async function getTopMazes(userId: string, limit: number) {
  return db
    .select({
      id: mazes.id,
      name: mazes.name,
      code: mazes.code,
      preview: mazes.preview,
      completions: mazes.executions,
      attempts: count(playSessions.id),
      completed: count(playSessions.usedAt),
    })
    .from(mazes)
    .leftJoin(playSessions, eq(playSessions.mazeId, mazes.id))
    .where(eq(mazes.userId, userId))
    .groupBy(mazes.id)
    .orderBy(desc(mazes.executions), desc(mazes.createdAt))
    .limit(limit)
}

export async function findUserByEmail(email: string) {
  const result = await db.select().from(users).where(eq(users.email, email))
  return result[0] ?? null
}

export async function createUser(data: CreateUserInput & { password: string }) {
  const result = await db.insert(users).values(data).returning()
  return result[0]
}

export async function updateUser(
  id: string,
  data: Partial<typeof users.$inferInsert>,
) {
  const result = await db
    .update(users)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(users.id, id))
    .returning()
  return result[0] ?? null
}

export async function deleteUser(id: string) {
  const result = await db.delete(users).where(eq(users.id, id)).returning()
  return result[0] ?? null
}
