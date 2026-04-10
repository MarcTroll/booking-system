import { boolean, integer, pgTable, text, varchar } from 'drizzle-orm/pg-core'
import { timestamps } from './helpers'

export const accessories = pgTable('accessories', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description'),
  maxCapacity: integer('max_capacity').default(1).notNull(),
  requiresCourt: boolean('requires_court').default(true).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  ...timestamps,
})
