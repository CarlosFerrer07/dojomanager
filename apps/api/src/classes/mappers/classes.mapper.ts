import type { ClassResponseDto } from '@dojomanager/contracts/classes';
import type { ClassRow } from '../types/classes.types.js';

export function toClassResponseDto(row: ClassRow): ClassResponseDto {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    capacity: row.capacity,
    active: row.active,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
