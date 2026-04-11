import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'
import { requireUserSession } from 'nuxt-oidc-auth/runtime/server/utils/session.js'
import { users } from '../database/schema'
import { useDB } from '../database'

export async function requireUser(event: H3Event) {
  const session = await requireUserSession(event)
  if (!session?.userInfo) {
    throw createError({ statusCode: 401, message: 'Authentication required' })
  }

  const claims = session.userInfo as Record<string, any>

  const db = useDB()
  const user = await db.query.users.findFirst({
    where: eq(users.oidcSubject, claims.sub as string),
  })

  if (!user) {
    throw createError({ statusCode: 401, message: 'User not found' })
  }

  return user
}

export async function requireAdmin(event: H3Event) {
  const user = await requireUser(event)
  if (user.role !== 'admin') {
    throw createError({ statusCode: 403, message: 'Admin access required' })
  }
  return user
}
