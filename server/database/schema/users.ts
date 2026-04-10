import { integer, pgTable, text, varchar } from 'drizzle-orm/pg-core'
import { userRoleEnum } from './enums'
import { timestamps } from './helpers'

export const users = pgTable('users', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  oidcSubject: varchar('oidc_subject', { length: 255 }).unique().notNull(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  displayName: varchar('display_name', { length: 255 }).notNull(),
  role: userRoleEnum('role').default('user').notNull(),
  avatarUrl: text('avatar_url'),
  ...timestamps,
})
