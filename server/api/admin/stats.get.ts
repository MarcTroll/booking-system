import { and, eq, gte, lte, sql, count, sum } from 'drizzle-orm'
import { bookings, invoices } from '../../database/schema'
import { useDB } from '../../database'

function toDateStr(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const db = useDB()

  const now = new Date()
  const startOfWeek = new Date(now)
  startOfWeek.setDate(now.getDate() - now.getDay() + 1) // Monday
  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6) // Sunday

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  const weekStr = toDateStr(startOfWeek)
  const weekEndStr = toDateStr(endOfWeek)
  const todayStr = toDateStr(now)

  // Bookings this week
  const [weekBookings] = await db
    .select({ count: count() })
    .from(bookings)
    .where(
      and(
        gte(bookings.date, weekStr),
        lte(bookings.date, weekEndStr),
        eq(bookings.status, 'confirmed'),
      ),
    )

  // Revenue this month (paid invoices)
  const [monthRevenue] = await db
    .select({ total: sum(invoices.totalAmount) })
    .from(invoices)
    .where(
      and(
        eq(invoices.status, 'paid'),
        gte(invoices.paidAt, startOfMonth),
        lte(invoices.paidAt, endOfMonth),
      ),
    )

  // Outstanding invoices
  const [outstandingInvoices] = await db
    .select({ count: count(), total: sum(invoices.totalAmount) })
    .from(invoices)
    .where(eq(invoices.status, 'open'))

  // Today's bookings
  const [todayBookings] = await db
    .select({ count: count() })
    .from(bookings)
    .where(
      and(
        eq(bookings.date, todayStr),
        eq(bookings.status, 'confirmed'),
      ),
    )

  return {
    bookingsThisWeek: weekBookings?.count ?? 0,
    revenueThisMonth: monthRevenue?.total || '0',
    outstandingInvoicesCount: outstandingInvoices?.count ?? 0,
    outstandingInvoicesTotal: outstandingInvoices?.total || '0',
    bookingsToday: todayBookings?.count ?? 0,
  }
})
