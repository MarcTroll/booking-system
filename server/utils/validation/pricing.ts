import { z } from 'zod'

export const createPricingSchema = z.object({
  name: z.string().min(1).max(255),
  category: z.enum(['court_member', 'court_guest', 'accessory']),
  accessoryId: z.number().int().positive().optional(),
  pricePerHour: z.string().regex(/^\d+(\.\d{1,2})?$/, 'Must be a valid price'),
  isActive: z.boolean().optional(),
  validFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  validTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
})

export const updatePricingSchema = createPricingSchema.partial()

export type CreatePricingInput = z.infer<typeof createPricingSchema>
export type UpdatePricingInput = z.infer<typeof updatePricingSchema>
