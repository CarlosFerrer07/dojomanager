import { describe, expect, it } from 'vitest';
import type { StudentRow } from '../types/students.types.js';
import { toStudentResponseDto } from './students.mapper.js';

const activeStudent = {
  id: 1,
  firstName: 'Alex',
  lastName: 'Lee',
  email: 'alex@example.com',
  active: true,
  deactivatedAt: null,
  archivedAt: null,
  createdAt: new Date('2024-01-01T10:00:00+02:00'),
  updatedAt: new Date('2026-03-01T03:00:00.123Z'),
} satisfies StudentRow;

describe('toStudentResponseDto', () => {
  it('maps every contract field and serializes dates as UTC ISO strings', () => {
    const student: StudentRow = {
      ...activeStudent,
      active: false,
      deactivatedAt: new Date('2025-01-01T09:00:00.000Z'),
      archivedAt: new Date('2026-03-01T03:00:00.123Z'),
    };

    const response = toStudentResponseDto(student);

    expect(response).toStrictEqual({
      id: 1,
      firstName: 'Alex',
      lastName: 'Lee',
      email: 'alex@example.com',
      active: false,
      deactivatedAt: '2025-01-01T09:00:00.000Z',
      archivedAt: '2026-03-01T03:00:00.123Z',
      createdAt: '2024-01-01T08:00:00.000Z',
      updatedAt: '2026-03-01T03:00:00.123Z',
    });
  });

  it('preserves null lifecycle timestamps', () => {
    const student = { ...activeStudent };

    const response = toStudentResponseDto(student);

    expect(response.deactivatedAt).toBeNull();
    expect(response.archivedAt).toBeNull();
  });

  it('omits properties outside the HTTP contract', () => {
    const student = { ...activeStudent, internalNote: 'Staff only' };

    const response = toStudentResponseDto(student);

    expect(response).not.toHaveProperty('internalNote');
  });
});
