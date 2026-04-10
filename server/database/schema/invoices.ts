import { integer, numeric, pgTable, timestamp, varchar } from 'drizzle-orm/pg-core'
import { invoiceStatusEnum } from './enums'
import { bookings } from './bookings'
import { profiles } from './profiles'
import { timestamps } from './helpers'

export const invoices = pgTable('invoices', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  invoiceNumber: varchar('invoice_number', { length: 50 }).unique().notNull(),
  bookingId: integer('booking_id').references(() => bookings.id).notNull(),
  issuedToProfileId: integer('issued_to_profile_id').references(() => profiles.id),
  issuedToGuestName: varchar('issued_to_guest_name', { length: 255 }),
  totalAmount: numeric('total_amount', { precision: 10, scale: 2 }).notNull(),
  status: invoiceStatusEnum('status').default('open').notNull(),
  issuedAt: timestamp('issued_at').defaultNow().notNull(),
  paidAt: timestamp('paid_at'),
  cancelledAt: timestamp('cancelled_at'),
  ...timestamps,
})
