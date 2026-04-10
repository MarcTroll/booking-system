import { eq } from 'drizzle-orm'
import { bookings } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const db = useDB()

  const booking = await db.query.bookings.findFirst({
    where: eq(bookings.id, id),
    with: {
      court: true,
      bookedBy: { columns: { id: true, displayName: true, email: true } },
      players: {
        with: { profile: { columns: { id: true, firstName: true, lastName: true } } },
      },
      accessories: {
        with: { accessory: true },
      },
      invoices: {
        with: { lineItems: true },
      },
      seriesChildren: {
        columns: { id: true, date: true, status: true },
      },
    },
  })

  if (!booking) {
    throw createError({ statusCode: 404, message: 'Booking not found' })
  }

  return booking
})
