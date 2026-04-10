import { eq } from 'drizzle-orm'
import { invoices } from '../../database/schema'
import { useDB } from '../../database'
import { updateInvoiceSchema } from '../../utils/validation/invoice'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const data = updateInvoiceSchema.parse(body)
  const db = useDB()

  const updateData: Record<string, any> = {
    status: data.status,
    updatedAt: new Date(),
  }

  if (data.status === 'paid') updateData.paidAt = new Date()
  if (data.status === 'cancelled') updateData.cancelledAt = new Date()

  const [invoice] = await db.update(invoices)
    .set(updateData)
    .where(eq(invoices.id, id))
    .returning()

  if (!invoice) {
    throw createError({ statusCode: 404, message: 'Invoice not found' })
  }

  return invoice
})
