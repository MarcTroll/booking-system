import { boolean, integer, pgTable, text, varchar } from 'drizzle-orm/pg-core'
import { timestamps } from './helpers'

export const courts = pgTable('courts', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  isActive: boolean('is_active').default(true).notNull(),
  sortOrder: integer('sort_order').default(0).notNull(),
  ...timestamps,
})
