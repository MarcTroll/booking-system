import { z } from 'zod'

export const createAccessorySchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  maxCapacity: z.number().int().positive().default(1),
  requiresCourt: z.boolean().default(true),
  isActive: z.boolean().optional(),
})

export const updateAccessorySchema = createAccessorySchema.partial()

export type CreateAccessoryInput = z.infer<typeof createAccessorySchema>
export type UpdateAccessoryInput = z.infer<typeof updateAccessorySchema>
