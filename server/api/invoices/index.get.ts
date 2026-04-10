import { and, between, eq, desc } from 'drizzle-orm'
import { invoices } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const query = getQuery(event)
  const { from, to, status, page = '1', limit = '20' } = query as Record<string, string>

  const db = useDB()
  const pageNum = Math.max(1, Number(page))
  const limitNum = Math.min(50, Math.max(1, Number(limit)))
  const offset = (pageNum - 1) * limitNum

  const conditions = []
  if (from && to) conditions.push(between(invoices.issuedAt, new Date(from), new Date(to)))
  if (status) conditions.push(eq(invoices.status, status as 'open' | 'paid' | 'cancelled'))

  const where = conditions.length > 0 ? and(...conditions) : undefined

  return db.query.invoices.findMany({
    where,
    with: {
      booking: {
        columns: { id: true, date: true, startTime: true, endTime: true },
        with: { court: { columns: { id: true, name: true } } },
      },
      issuedToProfile: { columns: { id: true, firstName: true, lastName: true } },
    },
    orderBy: desc(invoices.issuedAt),
    limit: limitNum,
    offset,
  })
})
