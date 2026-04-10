import { eq } from 'drizzle-orm'
import { courts } from '../../database/schema'
import { useDB } from '../../database'
import { updateCourtSchema } from '../../utils/validation/court'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = Number(getRouterParam(event, 'id'))
  const body = await readBody(event)
  const data = updateCourtSchema.parse(body)
  const db = useDB()

  const [court] = await db.update(courts)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(courts.id, id))
    .returning()

  if (!court) {
    throw createError({ statusCode: 404, message: 'Court not found' })
  }

  return court
})
