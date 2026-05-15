import { eq } from 'drizzle-orm'
import { db } from '../../db/client.js'
import { users, mazes } from '../../db/schema/index.js'
import type { CreateUserInput, UpdateUserInput } from './users.schema.js'

export async function findUserById(id: string) {
  const result = await db
    .select()
    .from(users)
    .where(eq(users.id, id))
  return result[0] ?? null
}

export async function findUserByIdWithMazes(id: string) {
  const result = await db.query.users.findFirst({
    where: eq(users.id, id),
    with: {
      mazes: {
        orderBy: (m, { desc }) => [desc(m.createdAt)],
      },
    },
  })
  return result ?? null
}

export async function findUserByEmail(email: string) {
  const result = await db.select().from(users).where(eq(users.email, email))
  return result[0] ?? null
}

export async function createUser(data: CreateUserInput & { password: string }) {
  const result = await db.insert(users).values(data).returning()
  return result[0]
}

export async function updateUser(id: string, data: Partial<typeof users.$inferInsert>) {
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
