import { and, eq, gte } from 'drizzle-orm'
import { bookings, invoices } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const query = getQuery(event)
  const scope = (query.scope as string) || 'single'

  const db = useDB()

  const booking = await db.query.bookings.findFirst({
    where: eq(bookings.id, id),
  })

  if (!booking) {
    throw createError({ statusCode: 404, message: 'Booking not found' })
  }

  if (booking.bookedById !== user.id && user.role !== 'admin') {
    throw createError({ statusCode: 403, message: 'Not authorized to cancel this booking' })
  }

  const now = new Date()

  // Cancel the booking
  await db.update(bookings)
    .set({ status: 'cancelled', updatedAt: now })
    .where(eq(bookings.id, id))

  // Cancel associated invoice
  await db.update(invoices)
    .set({ status: 'cancelled', cancelledAt: now, updatedAt: now })
    .where(eq(invoices.bookingId, id))

  // Handle series cancellation
  if (scope === 'future' && (booking.recurrenceRule || booking.seriesId === null)) {
    const seriesParentId = booking.seriesId || id
    const today = new Date().toISOString().split('T')[0]!

    // Get all future children
    const futureChildren = await db
      .select({ id: bookings.id })
      .from(bookings)
      .where(
        and(
          eq(bookings.seriesId, seriesParentId),
          gte(bookings.date, today),
          eq(bookings.status, 'confirmed'),
        ),
      )

    for (const child of futureChildren) {
      await db.update(bookings)
        .set({ status: 'cancelled', updatedAt: now })
        .where(eq(bookings.id, child.id))

      await db.update(invoices)
        .set({ status: 'cancelled', cancelledAt: now, updatedAt: now })
        .where(eq(invoices.bookingId, child.id))
    }
  }

  return { success: true }
})
