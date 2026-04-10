import { relations } from 'drizzle-orm'
import { users } from './users'
import { profiles } from './profiles'
import { courts } from './courts'
import { accessories } from './accessories'
import { bookings } from './bookings'
import { bookingPlayers } from './booking-players'
import { bookingAccessories } from './booking-accessories'
import { priceConfigurations } from './price-configurations'
import { invoices } from './invoices'
import { invoiceLineItems } from './invoice-line-items'

export const usersRelations = relations(users, ({ many }) => ({
  bookings: many(bookings),
  profiles: many(profiles),
}))

export const profilesRelations = relations(profiles, ({ one, many }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
  bookingPlayers: many(bookingPlayers),
}))

export const courtsRelations = relations(courts, ({ many }) => ({
  bookings: many(bookings),
}))

export const accessoriesRelations = relations(accessories, ({ many }) => ({
  bookingAccessories: many(bookingAccessories),
  priceConfigurations: many(priceConfigurations),
}))

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  court: one(courts, {
    fields: [bookings.courtId],
    references: [courts.id],
  }),
  bookedBy: one(users, {
    fields: [bookings.bookedById],
    references: [users.id],
  }),
  seriesParent: one(bookings, {
    fields: [bookings.seriesId],
    references: [bookings.id],
    relationName: 'series',
  }),
  seriesChildren: many(bookings, { relationName: 'series' }),
  players: many(bookingPlayers),
  accessories: many(bookingAccessories),
  invoices: many(invoices),
}))

export const bookingPlayersRelations = relations(bookingPlayers, ({ one }) => ({
  booking: one(bookings, {
    fields: [bookingPlayers.bookingId],
    references: [bookings.id],
  }),
  profile: one(profiles, {
    fields: [bookingPlayers.profileId],
    references: [profiles.id],
  }),
}))

export const bookingAccessoriesRelations = relations(bookingAccessories, ({ one }) => ({
  booking: one(bookings, {
    fields: [bookingAccessories.bookingId],
    references: [bookings.id],
  }),
  accessory: one(accessories, {
    fields: [bookingAccessories.accessoryId],
    references: [accessories.id],
  }),
}))

export const priceConfigurationsRelations = relations(priceConfigurations, ({ one }) => ({
  accessory: one(accessories, {
    fields: [priceConfigurations.accessoryId],
    references: [accessories.id],
  }),
}))

export const invoicesRelations = relations(invoices, ({ one, many }) => ({
  booking: one(bookings, {
    fields: [invoices.bookingId],
    references: [bookings.id],
  }),
  issuedToProfile: one(profiles, {
    fields: [invoices.issuedToProfileId],
    references: [profiles.id],
  }),
  lineItems: many(invoiceLineItems),
}))

export const invoiceLineItemsRelations = relations(invoiceLineItems, ({ one }) => ({
  invoice: one(invoices, {
    fields: [invoiceLineItems.invoiceId],
    references: [invoices.id],
  }),
}))
