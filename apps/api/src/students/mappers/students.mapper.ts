import type { StudentResponseDto } from '@dojomanager/contracts/students';
import type { StudentRow } from '../types/students.types.js';

export function toStudentResponseDto(student: StudentRow): StudentResponseDto {
  return {
    id: student.id,
    firstName: student.firstName,
    lastName: student.lastName,
    email: student.email,
    active: student.active,
    deactivatedAt: student.deactivatedAt?.toISOString() ?? null,
    archivedAt: student.archivedAt?.toISOString() ?? null,
    createdAt: student.createdAt.toISOString(),
    updatedAt: student.updatedAt.toISOString(),
  };
}
