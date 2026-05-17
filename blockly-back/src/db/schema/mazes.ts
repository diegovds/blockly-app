import {
  integer,
  json,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'
import { users } from './users.js'

export const mazes = pgTable('mazes', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  image: varchar('image', { length: 255 }).notNull(),
  preview: varchar('preview', { length: 255 }).notNull(),
  levels: json('levels').notNull(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  executions: integer('executions').default(0).notNull(),
  code: varchar('code', { length: 8 }).notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
})

export const mazesRelations = relations(mazes, ({ one }) => ({
  user: one(users, {
    fields: [mazes.userId],
    references: [users.id],
  }),
}))
