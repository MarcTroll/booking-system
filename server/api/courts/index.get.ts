import { eq, asc } from 'drizzle-orm'
import { courts } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const db = useDB()
  const query = getQuery(event)
  const showAll = query.all === 'true'

  const result = await db.query.courts.findMany({
    where: showAll ? undefined : eq(courts.isActive, true),
    orderBy: asc(courts.sortOrder),
  })

  return result
})
