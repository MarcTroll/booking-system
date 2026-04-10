import { and, eq, ne, sql } from 'drizzle-orm'
import { bookings } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const query = getQuery(event)
  const { courtId, date, startTime, endTime, excludeBookingId } = query as {
    courtId: string
    date: string
    startTime: string
    endTime: string
    excludeBookingId?: string
  }

  if (!courtId || !date || !startTime || !endTime) {
    throw createError({ statusCode: 400, message: 'courtId, date, startTime, and endTime are required' })
  }

  const db = useDB()

  const conflicts = await db
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.courtId, Number(courtId)),
        eq(bookings.date, date),
        eq(bookings.status, 'confirmed'),
        sql`${bookings.startTime} < ${endTime}`,
        sql`${bookings.endTime} > ${startTime}`,
        excludeBookingId ? ne(bookings.id, Number(excludeBookingId)) : undefined,
      ),
    )

  return {
    hasConflict: conflicts.length > 0,
    conflicts,
  }
})
