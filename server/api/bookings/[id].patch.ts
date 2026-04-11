import { and, eq, gte } from 'drizzle-orm'
import { bookings } from '../../database/schema'
import { useDB } from '../../database'
import { updateBookingSchema } from '../../utils/validation/booking'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const data = updateBookingSchema.parse(body)
  const db = useDB()

  const booking = await db.query.bookings.findFirst({
    where: eq(bookings.id, id),
  })

  if (!booking) {
    throw createError({ statusCode: 404, message: 'Booking not found' })
  }

  // Only owner or admin can edit
  if (booking.bookedById !== user.id && user.role !== 'admin') {
    throw createError({ statusCode: 403, message: 'Not authorized to edit this booking' })
  }

  const updateData: Record<string, any> = { updatedAt: new Date() }
  if (data.courtId !== undefined) updateData.courtId = data.courtId
  if (data.date) updateData.date = data.date
  if (data.startTime) updateData.startTime = data.startTime
  if (data.endTime) updateData.endTime = data.endTime
  if (data.notes !== undefined) updateData.notes = data.notes

  const [updated] = await db.update(bookings)
    .set(updateData)
    .where(eq(bookings.id, id))
    .returning()

  // If scope is 'future', also update future series children
  if (data.scope === 'future' && booking.recurrenceRule) {
    const today = new Date().toISOString().split('T')[0]!
    await db.update(bookings)
      .set(updateData)
      .where(
        and(
          eq(bookings.seriesId, id),
          gte(bookings.date, today),
        ),
      )
  }

  return updated
})
