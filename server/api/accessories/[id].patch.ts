import { eq } from 'drizzle-orm'
import { accessories } from '../../database/schema'
import { useDB } from '../../database'
import { updateAccessorySchema } from '../../utils/validation/accessory'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const data = updateAccessorySchema.parse(body)
  const db = useDB()

  const [accessory] = await db.update(accessories)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(accessories.id, id))
    .returning()

  if (!accessory) {
    throw createError({ statusCode: 404, message: 'Accessory not found' })
  }

  return accessory
})
