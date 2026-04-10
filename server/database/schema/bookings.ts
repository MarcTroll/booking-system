import { date, index, integer, jsonb, pgTable, text, time } from 'drizzle-orm/pg-core'
import { bookingStatusEnum } from './enums'
import { courts } from './courts'
import { users } from './users'
import { timestamps } from './helpers'

export type RecurrenceRule = {
  frequency: 'weekly' | 'biweekly' | 'monthly'
  endDate: string // ISO date string
  dayOfWeek: number // 0-6
}

export const bookings = pgTable('bookings', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  courtId: integer('court_id').references(() => courts.id),
  bookedById: integer('booked_by_id').references(() => users.id).notNull(),
  date: date('date').notNull(),
  startTime: time('start_time').notNull(),
  endTime: time('end_time').notNull(),
  notes: text('notes'),
  status: bookingStatusEnum('status').default('confirmed').notNull(),
  seriesId: integer('series_id'),
  recurrenceRule: jsonb('recurrence_rule').$type<RecurrenceRule>(),
  ...timestamps,
}, (table) => [
  index('bookings_court_date_time_idx').on(table.courtId, table.date, table.startTime, table.endTime),
  index('bookings_series_idx').on(table.seriesId),
  index('bookings_date_idx').on(table.date),
])
