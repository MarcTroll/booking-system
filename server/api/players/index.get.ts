import { and, ilike, or, eq } from 'drizzle-orm'
import { profiles } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const query = getQuery(event)
  const search = (query.q as string) || ''
  const limit = Math.min(Number(query.limit) || 20, 50)

  const db = useDB()

  const searchCondition = search
    ? or(
        ilike(profiles.firstName, `%${search}%`),
        ilike(profiles.lastName, `%${search}%`),
        ilike(profiles.email, `%${search}%`),
      )
    : undefined

  const where = searchCondition
    ? and(searchCondition, eq(profiles.status, 'active'))
    : eq(profiles.status, 'active')

  return db.query.profiles.findMany({
    where,
    limit,
    columns: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      status: true,
    },
  })
})
