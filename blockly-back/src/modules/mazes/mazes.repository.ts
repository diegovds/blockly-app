import {
  and,
  count,
  desc,
  eq,
  gt,
  ilike,
  isNull,
  not,
  or,
  sql,
} from 'drizzle-orm'
import { db } from '../../db/client.js'
import { mazes, playSessions } from '../../db/schema/index.js'

export async function findAll(pagination: { limit: number; offset: number }) {
  return db.query.mazes.findMany({
    orderBy: desc(mazes.createdAt),
    limit: pagination.limit,
    offset: pagination.offset,
    with: { user: { columns: { name: true } } },
  })
}

export async function countAll() {
  const result = await db.select({ total: count() }).from(mazes)
  return result[0]?.total ?? 0
}

export async function search(
  query: string,
  pagination: { limit: number; offset: number },
) {
  return db.query.mazes.findMany({
    where: or(ilike(mazes.name, `%${query}%`), ilike(mazes.code, `%${query}%`)),
    orderBy: desc(mazes.createdAt),
    limit: pagination.limit,
    offset: pagination.offset,
    with: { user: { columns: { name: true } } },
  })
}

export async function countSearch(query: string) {
  const result = await db
    .select({ total: count() })
    .from(mazes)
    .where(or(ilike(mazes.name, `%${query}%`), ilike(mazes.code, `%${query}%`)))

  return result[0]?.total ?? 0
}

export async function searchByCode(
  query: string,
  pagination: { limit: number; offset: number },
) {
  const code = query.trim().replace(/^#/, '')

  return db.query.mazes.findMany({
    where: ilike(mazes.code, `%${code}%`),
    orderBy: desc(mazes.createdAt),
    limit: pagination.limit,
    offset: pagination.offset,
    with: { user: { columns: { name: true } } },
  })
}

export async function countSearchByCode(query: string) {
  const code = query.trim().replace(/^#/, '')
  const result = await db
    .select({ total: count() })
    .from(mazes)
    .where(ilike(mazes.code, `%${code}%`))

  return result[0]?.total ?? 0
}

export async function searchByName(
  query: string,
  pagination: { limit: number; offset: number },
) {
  const code = query.trim().replace(/^#/, '')
  return db.query.mazes.findMany({
    where: and(
      ilike(mazes.name, `%${query}%`),
      not(ilike(mazes.code, `%${code}%`)),
    ),
    orderBy: desc(mazes.createdAt),
    limit: pagination.limit,
    offset: pagination.offset,
    with: { user: { columns: { name: true } } },
  })
}

export async function countSearchByName(query: string) {
  const code = query.trim().replace(/^#/, '')
  const result = await db
    .select({ total: count() })
    .from(mazes)
    .where(
      and(ilike(mazes.name, `%${query}%`), not(ilike(mazes.code, `%${code}%`))),
    )

  return result[0]?.total ?? 0
}

export async function findById(id: string) {
  const result = await db.query.mazes.findFirst({
    where: eq(mazes.id, id),
    with: { user: { columns: { name: true } } },
  })
  return result ?? null
}

export async function findByCode(code: string) {
  const result = await db.select().from(mazes).where(eq(mazes.code, code))
  return result[0] ?? null
}

export async function createPlaySession(data: {
  mazeId: string
  tokenHash: string
  expiresAt: Date
}) {
  const result = await db.insert(playSessions).values(data).returning()
  return result[0]
}

export async function create(data: {
  name: string
  image: string
  preview: string
  levels: unknown
  userId: string
  code: string
}) {
  const result = await db
    .insert(mazes)
    .values({ ...data, executions: 0 })
    .returning()
  return result[0]
}

export async function update(
  id: string,
  userId: string,
  data: {
    name?: string
    image?: string
    preview?: string
    levels?: unknown
    executions?: number
  },
) {
  const result = await db
    .update(mazes)
    .set({ ...data, updatedAt: new Date() })
    .where(and(eq(mazes.id, id), eq(mazes.userId, userId)))
    .returning()
  return result[0] ?? null
}

export async function consumePlaySessionAndIncrementExecutions(data: {
  mazeId: string
  tokenHash: string
  now: Date
}) {
  return db.transaction(async (tx) => {
    const consumedSessions = await tx
      .update(playSessions)
      .set({ usedAt: data.now })
      .where(
        and(
          eq(playSessions.mazeId, data.mazeId),
          eq(playSessions.tokenHash, data.tokenHash),
          isNull(playSessions.usedAt),
          gt(playSessions.expiresAt, data.now),
        ),
      )
      .returning()

    if (!consumedSessions[0]) return null

    const updatedMazes = await tx
      .update(mazes)
      .set({
        executions: sql`${mazes.executions} + 1`,
        updatedAt: data.now,
      })
      .where(eq(mazes.id, data.mazeId))
      .returning()

    return updatedMazes[0] ?? null
  })
}

export async function remove(id: string, userId: string) {
  const result = await db
    .delete(mazes)
    .where(and(eq(mazes.id, id), eq(mazes.userId, userId)))
    .returning()
  return result[0] ?? null
}
