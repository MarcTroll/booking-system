import { eq } from 'drizzle-orm'
import { priceConfigurations } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const db = useDB()
  const query = getQuery(event)
  const showAll = query.all === 'true'

  return db.query.priceConfigurations.findMany({
    where: showAll ? undefined : eq(priceConfigurations.isActive, true),
    with: { accessory: true },
  })
})
