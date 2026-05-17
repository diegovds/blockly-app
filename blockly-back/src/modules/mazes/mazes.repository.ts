import { and, desc, eq, ilike, or } from 'drizzle-orm'
import { db } from '../../db/client.js'
import { mazes } from '../../db/schema/index.js'

export async function findAll() {
  return db.query.mazes.findMany({
    orderBy: desc(mazes.createdAt),
    with: { user: { columns: { name: true } } },
  })
}

export async function search(query: string) {
  return db.query.mazes.findMany({
    where: or(ilike(mazes.name, `%${query}%`), ilike(mazes.code, `%${query}%`)),
    orderBy: desc(mazes.createdAt),
    with: { user: { columns: { name: true } } },
  })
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

export async function remove(id: string, userId: string) {
  const result = await db
    .delete(mazes)
    .where(and(eq(mazes.id, id), eq(mazes.userId, userId)))
    .returning()
  return result[0] ?? null
}
