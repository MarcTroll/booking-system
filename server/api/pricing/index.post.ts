import { priceConfigurations } from '../../database/schema'
import { useDB } from '../../database'
import { createPricingSchema } from '../../utils/validation/pricing'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readBody(event)
  const data = createPricingSchema.parse(body)
  const db = useDB()

  const [pricing] = await db.insert(priceConfigurations).values(data).returning()
  return pricing
})
