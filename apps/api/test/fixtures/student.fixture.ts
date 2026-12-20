import type { Student } from '../../src/students/types/students.types.js';

type StudentResponse = Omit<
  Student,
  'createdAt' | 'updatedAt' | 'deactivatedAt'
> & {
  createdAt: string;
  updatedAt: string;
  deactivatedAt: string | null;
};

export const studentInput = {
  firstName: 'Alex',
  lastName: 'Lee',
  email: 'alex@example.com',
} as const;

export function studentFixture(
  overrides: Partial<StudentResponse> = {},
): StudentResponse {
  return {
    id: 1,
    ...studentInput,
    active: true,
    deactivatedAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

export function studentRow(student: StudentResponse) {
  // Drizzle reads PostgreSQL result rows in column-selection order.
  return [
    student.id,
    student.firstName,
    student.lastName,
    student.email,
    student.active,
    student.deactivatedAt,
    student.createdAt,
    student.updatedAt,
  ];
}
