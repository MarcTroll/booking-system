import { eq } from 'drizzle-orm'
import { profiles } from '../../database/schema'
import { useDB } from '../../database'

interface ExternalMember {
  id: number
  salutation: string | null
  title: string | null
  firstName: string
  lastName: string
  phonePrivate: string | null
  phoneMobile: string | null
  email: string | null
  entryDate: string | null
  address: string | null
  addressSupplement: string | null
  postalCode: string | null
  city: string | null
  country: string | null
  nationality: string | null
  status: string | null
  exitDate: string | null
  gender: string | null
  birthDate: string | null
}

export default defineTask({
  meta: {
    name: 'players:sync',
    description: 'Sync active player profiles from external members API',
  },
  async run() {
    const config = useRuntimeConfig()
    const apiUrl = config.externalMembersApiUrl

    if (!apiUrl) {
      console.warn('players:sync - NUXT_EXTERNAL_MEMBERS_API_URL not configured')
      return { result: 'skipped' }
    }

    const db = useDB()
    let created = 0
    let updated = 0

    try {
      const members = await $fetch<ExternalMember[]>(`${apiUrl}/members`)

      if (!members || !Array.isArray(members)) {
        console.error('players:sync - Invalid response from members API')
        return { result: 'error' }
      }

      const now = new Date()

      for (const member of members) {
        const existing = await db.query.profiles.findFirst({
          where: eq(profiles.id, member.id),
        })

        if (existing) {
          await db.update(profiles)
            .set({
              firstName: member.firstName,
              lastName: member.lastName,
              email: member.email,
              phone: member.phoneMobile || member.phonePrivate,
              status: member.status,
              syncedAt: now,
              updatedAt: now,
            })
            .where(eq(profiles.id, member.id))
          updated++
        } else {
          await db.insert(profiles)
            .values({
              id: member.id,
              firstName: member.firstName,
              lastName: member.lastName,
              email: member.email,
              phone: member.phoneMobile || member.phonePrivate,
              status: member.status,
              syncedAt: now,
            })
          created++
        }
      }

      console.log(`players:sync - Completed: ${created} created, ${updated} updated`)
      return { result: 'success', created, updated }
    } catch (error) {
      console.error('players:sync - Failed:', error)
      return { result: 'error', error: String(error) }
    }
  },
})
