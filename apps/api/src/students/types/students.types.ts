import type { students } from '../../database/schema/students.js';

export type Student = typeof students.$inferSelect;
