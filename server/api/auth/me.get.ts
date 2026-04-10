import { eq } from 'drizzle-orm'
import { profiles } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const db = useDB()

  const userProfiles = await db.query.profiles.findMany({
    where: eq(profiles.userId, user.id),
  })

  return {
    ...user,
    profiles: userProfiles,
  }
})
