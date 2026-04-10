import { eq } from 'drizzle-orm'
import { accessories } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const db = useDB()
  const query = getQuery(event)
  const showAll = query.all === 'true'

  return db.query.accessories.findMany({
    where: showAll ? undefined : eq(accessories.isActive, true),
  })
})
