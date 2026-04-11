import { eq } from 'drizzle-orm'
import { getUserSession } from 'nuxt-oidc-auth/runtime/server/utils/session.js'
import { users, profiles } from '../database/schema'
import { useDB } from '../database'

// Zitadel sends project roles as: { "urn:zitadel:iam:org:project:roles": { "admin": { ... } } }
function extractZitadelRole(userInfo: Record<string, unknown>): 'admin' | 'user' {
  const rolesKey = Object.keys(userInfo).find(k => k.includes('roles'))
  if (!rolesKey) return 'user'
  const roles = userInfo[rolesKey] as Record<string, unknown> | undefined
  if (roles && 'admin' in roles) return 'admin'
  return 'user'
}

export default defineNitroPlugin((nitroApp) => {
  // Hook into OIDC session creation to sync user to database
  nitroApp.hooks.hook('oidc:login' as any, async (event: any) => {
    const session = await getUserSession(event)
    if (!session?.userInfo) return

    const db = useDB()
    const claims = session.userInfo as Record<string, any>
    const sub = claims.sub as string
    const email = (claims.email as string) || ''
    const displayName = (claims.name as string) || (claims.preferred_username as string) || email
    const role = extractZitadelRole(claims)

    // Upsert user
    const existingUser = await db.query.users.findFirst({
      where: eq(users.oidcSubject, sub),
    })

    let userId: number

    if (existingUser) {
      await db.update(users)
        .set({ email, displayName, role, updatedAt: new Date() })
        .where(eq(users.id, existingUser.id))
      userId = existingUser.id
    } else {
      const [newUser] = await db.insert(users)
        .values({ oidcSubject: sub, email, displayName, role })
        .returning({ id: users.id })
      userId = newUser.id
    }

    // Link profiles by email via external members API
    if (email) {
      try {
        const config = useRuntimeConfig()
        const apiUrl = config.externalMembersApiUrl
        if (!apiUrl) return

        const members = await $fetch<any[]>(`${apiUrl}/members/by-email`, {
          query: { email },
        })

        if (members && members.length > 0) {
          for (const member of members) {
            await db.update(profiles)
              .set({ userId })
              .where(eq(profiles.id, member.id))
          }
        }
      } catch (error) {
        console.warn('Failed to link profiles for user:', email, error)
      }
    }
  })
})
