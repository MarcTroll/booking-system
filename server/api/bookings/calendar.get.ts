import { and, between, eq } from 'drizzle-orm'
import { bookings } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const query = getQuery(event)
  const { from, to } = query as { from: string; to: string }

  if (!from || !to) {
    throw createError({ statusCode: 400, message: 'from and to date are required' })
  }

  const db = useDB()

  return db.query.bookings.findMany({
    where: and(
      between(bookings.date, from, to),
      eq(bookings.status, 'confirmed'),
    ),
    with: {
      court: true,
      bookedBy: { columns: { id: true, displayName: true } },
      players: {
        with: { profile: { columns: { id: true, firstName: true, lastName: true } } },
      },
      accessories: {
        with: { accessory: { columns: { id: true, name: true } } },
      },
    },
    orderBy: (bookings, { asc }) => [asc(bookings.date), asc(bookings.startTime)],
  })
})
