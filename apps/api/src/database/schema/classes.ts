import { sql } from 'drizzle-orm';
import {
  boolean,
  check,
  integer,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export const classes = pgTable(
  'classes',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    name: text('name').notNull(),
    description: text('description'),
    startsAt: timestamp('starts_at', {
      precision: 3,
      withTimezone: true,
    }).notNull(),
    endsAt: timestamp('ends_at', {
      precision: 3,
      withTimezone: true,
    }).notNull(),
    capacity: integer('capacity').notNull(),
    active: boolean('active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check('classes_capacity_positive', sql`${table.capacity} > 0`),
    check('classes_valid_schedule', sql`${table.endsAt} > ${table.startsAt}`),
    check('classes_starts_at_finite', sql`isfinite(${table.startsAt})`),
    check('classes_ends_at_finite', sql`isfinite(${table.endsAt})`),
    check('classes_created_at_finite', sql`isfinite(${table.createdAt})`),
    check('classes_updated_at_finite', sql`isfinite(${table.updatedAt})`),
  ],
);
