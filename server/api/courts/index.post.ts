import { courts } from '../../database/schema'
import { useDB } from '../../database'
import { createCourtSchema } from '../../utils/validation/court'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readBody(event)
  const data = createCourtSchema.parse(body)
  const db = useDB()

  const [court] = await db.insert(courts).values(data).returning()
  return court
})
