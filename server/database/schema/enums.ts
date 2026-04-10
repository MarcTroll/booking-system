import { pgEnum } from 'drizzle-orm/pg-core'

export const userRoleEnum = pgEnum('user_role', ['admin', 'user'])
export const bookingStatusEnum = pgEnum('booking_status', ['confirmed', 'cancelled'])
export const invoiceStatusEnum = pgEnum('invoice_status', ['open', 'paid', 'cancelled'])
export const priceCategoryEnum = pgEnum('price_category', ['court_member', 'court_guest', 'accessory'])
export const lineItemTypeEnum = pgEnum('line_item_type', ['court_rental', 'accessory_rental', 'guest_fee', 'member_fee'])
