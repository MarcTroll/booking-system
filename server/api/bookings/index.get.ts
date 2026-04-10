import { and, between, eq, desc } from 'drizzle-orm'
import { bookings } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const query = getQuery(event)
  const { from, to, courtId, status, page = '1', limit = '20' } = query as Record<string, string>

  const db = useDB()
  const pageNum = Math.max(1, Number(page))
  const limitNum = Math.min(50, Math.max(1, Number(limit)))
  const offset = (pageNum - 1) * limitNum

  const conditions = []
  if (from && to) conditions.push(between(bookings.date, from, to))
  if (courtId) conditions.push(eq(bookings.courtId, Number(courtId)))
  if (status) conditions.push(eq(bookings.status, status as 'confirmed' | 'cancelled'))

  const where = conditions.length > 0 ? and(...conditions) : undefined

  const items = await db.query.bookings.findMany({
    where,
    with: {
      court: true,
      bookedBy: { columns: { id: true, displayName: true } },
      players: {
        with: { profile: { columns: { id: true, firstName: true, lastName: true } } },
      },
    },
    orderBy: desc(bookings.date),
    limit: limitNum,
    offset,
  })

  return items
})
