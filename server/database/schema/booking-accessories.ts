import { integer, pgTable } from 'drizzle-orm/pg-core'
import { bookings } from './bookings'
import { accessories } from './accessories'

export const bookingAccessories = pgTable('booking_accessories', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  bookingId: integer('booking_id').references(() => bookings.id, { onDelete: 'cascade' }).notNull(),
  accessoryId: integer('accessory_id').references(() => accessories.id).notNull(),
  quantity: integer('quantity').default(1).notNull(),
})
