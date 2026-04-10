import { eq } from 'drizzle-orm'
import { priceConfigurations } from '../../database/schema'
import { useDB } from '../../database'
import { updatePricingSchema } from '../../utils/validation/pricing'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const data = updatePricingSchema.parse(body)
  const db = useDB()

  const [pricing] = await db.update(priceConfigurations)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(priceConfigurations.id, id))
    .returning()

  if (!pricing) {
    throw createError({ statusCode: 404, message: 'Pricing rule not found' })
  }

  return pricing
})
