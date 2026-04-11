import type { H3Event } from 'h3'
import { eq } from 'drizzle-orm'
import { users } from '../database/schema'
import { useDB } from '../database'

// getUserSession is auto-imported by nuxt-oidc-auth at runtime
declare function getUserSession(event: H3Event, options?: any): Promise<any>

export async function requireUser(event: H3Event) {
  const session = await getUserSession(event)
  if (!session?.user) {
    throw createError({ statusCode: 401, message: 'Authentication required' })
  }

  const claims = session.user as Record<string, any>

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
