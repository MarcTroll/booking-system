import { z } from 'zod'

const timeRegex = /^([01]\d|2[0-3]):(00|30)$/

const timeSchema = z.string().regex(timeRegex, 'Time must be in HH:00 or HH:30 format')

const playerSchema = z.object({
  profileId: z.number().int().positive().optional(),
  guestName: z.string().min(1).max(255).optional(),
  isGuest: z.boolean(),
}).refine(
  (data) => (data.isGuest && data.guestName) || (!data.isGuest && data.profileId),
  { message: 'Either profileId (for members) or guestName (for guests) is required' },
)

const accessorySchema = z.object({
  accessoryId: z.number().int().positive(),
  quantity: z.number().int().positive().default(1),
})

const recurrenceSchema = z.object({
  frequency: z.enum(['weekly', 'biweekly', 'monthly']),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
}).optional()

export const createBookingSchema = z.object({
  courtId: z.number().int().positive().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  startTime: timeSchema,
  endTime: timeSchema,
  notes: z.string().max(1000).optional(),
  players: z.array(playerSchema).min(1),
  accessories: z.array(accessorySchema).optional(),
  recurrence: recurrenceSchema,
})

export const updateBookingSchema = z.object({
  courtId: z.number().int().positive().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  startTime: timeSchema.optional(),
  endTime: timeSchema.optional(),
  notes: z.string().max(1000).optional(),
  players: z.array(playerSchema).optional(),
  accessories: z.array(accessorySchema).optional(),
  scope: z.enum(['single', 'future']).optional(),
})

export type CreateBookingInput = z.infer<typeof createBookingSchema>
export type UpdateBookingInput = z.infer<typeof updateBookingSchema>
