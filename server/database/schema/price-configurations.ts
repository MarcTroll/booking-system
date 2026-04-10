import { boolean, date, integer, numeric, pgTable, varchar } from 'drizzle-orm/pg-core'
import { priceCategoryEnum } from './enums'
import { accessories } from './accessories'
import { timestamps } from './helpers'

export const priceConfigurations = pgTable('price_configurations', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  name: varchar('name', { length: 255 }).notNull(),
  category: priceCategoryEnum('category').notNull(),
  accessoryId: integer('accessory_id').references(() => accessories.id),
  pricePerHour: numeric('price_per_hour', { precision: 10, scale: 2 }).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  validFrom: date('valid_from').notNull(),
  validTo: date('valid_to'),
  ...timestamps,
})
