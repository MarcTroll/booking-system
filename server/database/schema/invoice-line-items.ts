import { integer, numeric, pgTable, varchar } from 'drizzle-orm/pg-core'
import { lineItemTypeEnum } from './enums'
import { invoices } from './invoices'

export const invoiceLineItems = pgTable('invoice_line_items', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  invoiceId: integer('invoice_id').references(() => invoices.id, { onDelete: 'cascade' }).notNull(),
  description: varchar('description', { length: 500 }).notNull(),
  quantity: numeric('quantity', { precision: 10, scale: 2 }).notNull(),
  unitPrice: numeric('unit_price', { precision: 10, scale: 2 }).notNull(),
  totalPrice: numeric('total_price', { precision: 10, scale: 2 }).notNull(),
  lineType: lineItemTypeEnum('line_type').notNull(),
})
