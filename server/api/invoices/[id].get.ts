import { eq } from 'drizzle-orm'
import { invoices } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const id = Number(getRouterParam(event, 'id'))
  const db = useDB()

  const invoice = await db.query.invoices.findFirst({
    where: eq(invoices.id, id),
    with: {
      lineItems: true,
      booking: {
        with: {
          court: true,
          players: {
            with: { profile: { columns: { id: true, firstName: true, lastName: true } } },
          },
        },
      },
      issuedToProfile: true,
    },
  })

  if (!invoice) {
    throw createError({ statusCode: 404, message: 'Invoice not found' })
  }

  return invoice
})
