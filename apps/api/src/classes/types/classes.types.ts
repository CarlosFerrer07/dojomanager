import type { classes } from '../../database/schema/classes.js';

export type ClassRow = typeof classes.$inferSelect;
export type ClassInsert = typeof classes.$inferInsert;
export type ClassUpdate = Partial<
  Pick<ClassInsert, 'name' | 'description' | 'startsAt' | 'endsAt' | 'capacity'>
>;
