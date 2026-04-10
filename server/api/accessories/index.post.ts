import { accessories } from '../../database/schema'
import { useDB } from '../../database'
import { createAccessorySchema } from '../../utils/validation/accessory'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const body = await readBody(event)
  const data = createAccessorySchema.parse(body)
  const db = useDB()

  const [accessory] = await db.insert(accessories).values(data).returning()
  return accessory
})
