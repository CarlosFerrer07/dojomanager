import type { students } from '../../database/schema/students.js';

export type Student = typeof students.$inferSelect;
export type StudentInsert = typeof students.$inferInsert;
export type StudentUpdate = Partial<
  Pick<StudentInsert, 'firstName' | 'lastName' | 'email'>
>;
