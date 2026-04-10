import { eq } from 'drizzle-orm'
import { accessories } from '../../database/schema'
import { useDB } from '../../database'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  const db = useDB()

  const [accessory] = await db.update(accessories)
    .set({ isActive: false, updatedAt: new Date() })
    .where(eq(accessories.id, id))
    .returning()

  if (!accessory) {
    throw createError({ statusCode: 404, message: 'Accessory not found' })
  }

  return accessory
})
