import { and, eq, ne, sql } from 'drizzle-orm'
import { accessories, bookings, bookingAccessories } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const query = getQuery(event)
  const { date, startTime, endTime, excludeBookingId } = query as {
    date: string
    startTime: string
    endTime: string
    excludeBookingId?: string
  }

  if (!date || !startTime || !endTime) {
    throw createError({ statusCode: 400, message: 'date, startTime, and endTime are required' })
  }

  const db = useDB()

  // Get all active accessories
  const allAccessories = await db.query.accessories.findMany({
    where: eq(accessories.isActive, true),
  })

  // Get booked accessory quantities for the given time slot
  const bookedQuery = db
    .select({
      accessoryId: bookingAccessories.accessoryId,
      totalBooked: sql<number>`sum(${bookingAccessories.quantity})`.as('total_booked'),
    })
    .from(bookingAccessories)
    .innerJoin(bookings, eq(bookingAccessories.bookingId, bookings.id))
    .where(
      and(
        eq(bookings.date, date),
        eq(bookings.status, 'confirmed'),
        sql`${bookings.startTime} < ${endTime}`,
        sql`${bookings.endTime} > ${startTime}`,
        excludeBookingId ? ne(bookings.id, Number(excludeBookingId)) : undefined,
      ),
    )
    .groupBy(bookingAccessories.accessoryId)

  const booked = await bookedQuery

  const bookedMap = new Map(booked.map(b => [b.accessoryId, Number(b.totalBooked)]))

  return allAccessories.map(acc => ({
    ...acc,
    booked: bookedMap.get(acc.id) || 0,
    available: acc.maxCapacity - (bookedMap.get(acc.id) || 0),
  }))
})
