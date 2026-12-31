import type {
  ClassResponseDto,
  CreateClassDto,
} from '@dojomanager/contracts/classes';

export const classInput = {
  name: 'Karate',
  description: null,
  startsAt: '2026-01-03T09:00:00.123Z',
  endsAt: '2026-01-03T10:00:00.456Z',
  capacity: 12,
} satisfies CreateClassDto;

export function classFixture(
  overrides: Partial<ClassResponseDto> = {},
): ClassResponseDto {
  return {
    id: 1,
    ...classInput,
    active: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

export function classRow(row: ClassResponseDto) {
  // Drizzle reads PostgreSQL result rows in column-selection order.
  return [
    row.id,
    row.name,
    row.description,
    row.startsAt,
    row.endsAt,
    row.capacity,
    row.active,
    row.createdAt,
    row.updatedAt,
  ];
}
