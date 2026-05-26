import { relations } from 'drizzle-orm'
import { pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'
import { mazes } from './mazes.js'

export const playSessions = pgTable('play_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  mazeId: uuid('maze_id')
    .references(() => mazes.id, { onDelete: 'cascade' })
    .notNull(),
  tokenHash: varchar('token_hash', { length: 64 }).notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
})

export const playSessionsRelations = relations(playSessions, ({ one }) => ({
  maze: one(mazes, {
    fields: [playSessions.mazeId],
    references: [mazes.id],
  }),
}))
