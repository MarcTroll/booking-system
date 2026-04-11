import { and, eq, lte, gte, or, isNull } from 'drizzle-orm'
import { invoices, invoiceLineItems, priceConfigurations } from '../database/schema'
import type { CreateBookingInput } from './validation/booking'

interface InvoiceContext {
  db: any
  bookingId: number
  date: string
  startTime: string
  endTime: string
  players: CreateBookingInput['players']
  accessories?: CreateBookingInput['accessories']
  courtId?: number
}

export async function generateInvoice(ctx: InvoiceContext) {
  const { db, bookingId, date, startTime, endTime, players, accessories, courtId } = ctx

  // Calculate duration in hours
  const startParts = startTime.split(':').map(Number)
  const endParts = endTime.split(':').map(Number)
  const startH = startParts[0] ?? 0
  const startM = startParts[1] ?? 0
  const endH = endParts[0] ?? 0
  const endM = endParts[1] ?? 0
  const durationHours = (endH * 60 + endM - startH * 60 - startM) / 60

  if (durationHours <= 0) return null

  // Get active pricing rules for this date
  const pricingRules = await db.query.priceConfigurations.findMany({
    where: and(
      eq(priceConfigurations.isActive, true),
      lte(priceConfigurations.validFrom, date),
      or(isNull(priceConfigurations.validTo), gte(priceConfigurations.validTo, date)),
    ),
  })

  const lineItems: Array<{
    description: string
    quantity: string
    unitPrice: string
    totalPrice: string
    lineType: 'court_rental' | 'accessory_rental' | 'guest_fee' | 'member_fee'
  }> = []

  // Court rental fees per player
  if (courtId) {
    const guestCount = players.filter(p => p.isGuest).length
    const memberCount = players.filter(p => !p.isGuest).length

    if (memberCount > 0) {
      const memberPrice = pricingRules.find((r: any) => r.category === 'court_member')
      if (memberPrice) {
        const total = Number(memberPrice.pricePerHour) * durationHours * memberCount
        lineItems.push({
          description: `Platzmiete Mitglied (${memberCount}x, ${durationHours}h)`,
          quantity: String(memberCount),
          unitPrice: String(Number(memberPrice.pricePerHour) * durationHours),
          totalPrice: String(total),
          lineType: 'member_fee',
        })
      }
    }

    if (guestCount > 0) {
      const guestPrice = pricingRules.find((r: any) => r.category === 'court_guest')
      if (guestPrice) {
        const total = Number(guestPrice.pricePerHour) * durationHours * guestCount
        lineItems.push({
          description: `Gastbeitrag (${guestCount}x, ${durationHours}h)`,
          quantity: String(guestCount),
          unitPrice: String(Number(guestPrice.pricePerHour) * durationHours),
          totalPrice: String(total),
          lineType: 'guest_fee',
        })
      }
    }
  }

  // Accessory fees
  if (accessories && accessories.length > 0) {
    for (const acc of accessories) {
      const accPrice = pricingRules.find((r: any) => r.category === 'accessory' && r.accessoryId === acc.accessoryId)
      if (accPrice) {
        const total = Number(accPrice.pricePerHour) * durationHours * acc.quantity
        lineItems.push({
          description: `Zubehör (${acc.quantity}x, ${durationHours}h)`,
          quantity: String(acc.quantity),
          unitPrice: String(Number(accPrice.pricePerHour) * durationHours),
          totalPrice: String(total),
          lineType: 'accessory_rental',
        })
      }
    }
  }

  if (lineItems.length === 0) return null

  const totalAmount = lineItems.reduce((sum, item) => sum + Number(item.totalPrice), 0)

  // Generate invoice number: INV-YYYYMMDD-XXXX
  const dateStr = date.replace(/-/g, '')
  const count = await db.select().from(invoices)
  const invoiceNumber = `INV-${dateStr}-${String(count.length + 1).padStart(4, '0')}`

  // Determine who to issue the invoice to
  const firstMember = players.find(p => !p.isGuest)
  const firstGuest = players.find(p => p.isGuest)

  const [invoice] = await db.insert(invoices).values({
    invoiceNumber,
    bookingId,
    issuedToProfileId: firstMember?.profileId || null,
    issuedToGuestName: !firstMember ? firstGuest?.guestName : null,
    totalAmount: String(totalAmount),
  }).returning()

  // Insert line items
  if (lineItems.length > 0) {
    await db.insert(invoiceLineItems).values(
      lineItems.map(item => ({ ...item, invoiceId: invoice.id })),
    )
  }

  return invoice
}
