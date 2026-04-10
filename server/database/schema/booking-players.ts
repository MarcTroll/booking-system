import { boolean, integer, pgTable, varchar } from 'drizzle-orm/pg-core'
import { bookings } from './bookings'
import { profiles } from './profiles'

export const bookingPlayers = pgTable('booking_players', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  bookingId: integer('booking_id').references(() => bookings.id, { onDelete: 'cascade' }).notNull(),
  profileId: integer('profile_id').references(() => profiles.id),
  guestName: varchar('guest_name', { length: 255 }),
  isGuest: boolean('is_guest').default(false).notNull(),
})
