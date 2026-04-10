import { z } from 'zod'

export const updateInvoiceSchema = z.object({
  status: z.enum(['open', 'paid', 'cancelled']),
})

export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>
