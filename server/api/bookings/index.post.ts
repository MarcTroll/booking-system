import { and, eq, sql } from 'drizzle-orm'
import { bookings, bookingPlayers, bookingAccessories, accessories } from '../../database/schema'
import { useDB } from '../../database'
import { createBookingSchema } from '../../utils/validation/booking'
import { expandRecurrence } from '~~/shared/utils/recurrence'
import { generateInvoice } from '../../utils/invoice-generator'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody(event)
  const data = createBookingSchema.parse(body)

  const db = useDB()

  // Validate court conflict
  if (data.courtId) {
    const conflicts = await db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.courtId, data.courtId),
          eq(bookings.date, data.date),
          eq(bookings.status, 'confirmed'),
          sql`${bookings.startTime} < ${data.endTime}`,
          sql`${bookings.endTime} > ${data.startTime}`,
        ),
      )

    if (conflicts.length > 0) {
      throw createError({ statusCode: 409, message: 'Time slot conflicts with an existing booking' })
    }
  }

  // Validate accessory availability
  if (data.accessories && data.accessories.length > 0) {
    for (const acc of data.accessories) {
      const accessory = await db.query.accessories.findFirst({
        where: eq(accessories.id, acc.accessoryId),
      })

      if (!accessory) {
        throw createError({ statusCode: 400, message: `Accessory ${acc.accessoryId} not found` })
      }

      // Check current bookings for this accessory at this time
      const bookedResult = await db
        .select({ total: sql<number>`coalesce(sum(${bookingAccessories.quantity}), 0)` })
        .from(bookingAccessories)
        .innerJoin(bookings, eq(bookingAccessories.bookingId, bookings.id))
        .where(
          and(
            eq(bookingAccessories.accessoryId, acc.accessoryId),
            eq(bookings.date, data.date),
            eq(bookings.status, 'confirmed'),
            sql`${bookings.startTime} < ${data.endTime}`,
            sql`${bookings.endTime} > ${data.startTime}`,
          ),
        )

      const booked = Number(bookedResult[0]?.total || 0)
      if (booked + acc.quantity > accessory.maxCapacity) {
        throw createError({
          statusCode: 409,
          message: `Not enough availability for ${accessory.name} (available: ${accessory.maxCapacity - booked}, requested: ${acc.quantity})`,
        })
      }
    }
  }

  // Build recurrence rule if provided
  const recurrenceRule = data.recurrence
    ? {
        frequency: data.recurrence.frequency,
        endDate: data.recurrence.endDate,
        dayOfWeek: new Date(data.date + 'T00:00:00').getDay(),
      }
    : null

  // Create the booking (series parent if recurring)
  const result = await db.insert(bookings).values({
    courtId: data.courtId || null,
    bookedById: user.id,
    date: data.date,
    startTime: data.startTime,
    endTime: data.endTime,
    notes: data.notes || null,
    recurrenceRule,
  }).returning()
  const parentBooking = result[0]!

  // Insert players for parent
  await insertBookingPlayers(db, parentBooking.id, data.players)

  // Insert accessories for parent
  if (data.accessories && data.accessories.length > 0) {
    await db.insert(bookingAccessories).values(
      data.accessories.map(acc => ({
        bookingId: parentBooking.id,
        accessoryId: acc.accessoryId,
        quantity: acc.quantity,
      })),
    )
  }

  // Generate invoice for parent
  await generateInvoice({
    db,
    bookingId: parentBooking.id,
    date: data.date,
    startTime: data.startTime,
    endTime: data.endTime,
    players: data.players,
    accessories: data.accessories,
    courtId: data.courtId,
  })

  // Handle recurrence - create child bookings
  if (recurrenceRule && data.recurrence) {
    const childDates = expandRecurrence(data.date, recurrenceRule)

    for (const childDate of childDates) {
      // Check conflicts for each child date
      let hasConflict = false
      if (data.courtId) {
        const conflicts = await db
          .select()
          .from(bookings)
          .where(
            and(
              eq(bookings.courtId, data.courtId),
              eq(bookings.date, childDate),
              eq(bookings.status, 'confirmed'),
              sql`${bookings.startTime} < ${data.endTime}`,
              sql`${bookings.endTime} > ${data.startTime}`,
            ),
          )
        hasConflict = conflicts.length > 0
      }

      if (hasConflict) continue // Skip conflicting dates

      const childResult = await db.insert(bookings).values({
        courtId: data.courtId || null,
        bookedById: user.id,
        date: childDate,
        startTime: data.startTime,
        endTime: data.endTime,
        notes: data.notes || null,
        seriesId: parentBooking.id,
      }).returning()
      const childBooking = childResult[0]!

      await insertBookingPlayers(db, childBooking.id, data.players)

      if (data.accessories && data.accessories.length > 0) {
        await db.insert(bookingAccessories).values(
          data.accessories.map(acc => ({
            bookingId: childBooking.id,
            accessoryId: acc.accessoryId,
            quantity: acc.quantity,
          })),
        )
      }

      await generateInvoice({
        db,
        bookingId: childBooking.id,
        date: childDate,
        startTime: data.startTime,
        endTime: data.endTime,
        players: data.players,
        accessories: data.accessories,
        courtId: data.courtId,
      })
    }
  }

  return parentBooking
})

async function insertBookingPlayers(db: any, bookingId: number, players: Array<{ profileId?: number; guestName?: string; isGuest: boolean }>) {
  if (players.length === 0) return

  await db.insert(bookingPlayers).values(
    players.map(p => ({
      bookingId,
      profileId: p.profileId || null,
      guestName: p.guestName || null,
      isGuest: p.isGuest,
    })),
  )
}
