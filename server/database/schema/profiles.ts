import { integer, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core'
import { users } from './users'
import { timestamps } from './helpers'

export const profiles = pgTable('profiles', {
  id: integer('id').primaryKey(), // ID from external members API, NOT auto-generated
  firstName: varchar('first_name', { length: 255 }).notNull(),
  lastName: varchar('last_name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  status: varchar('status', { length: 50 }),
  syncedAt: timestamp('synced_at').notNull(),
  userId: integer('user_id').references(() => users.id),
  ...timestamps,
})
