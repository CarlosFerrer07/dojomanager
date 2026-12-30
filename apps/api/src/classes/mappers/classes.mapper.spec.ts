import { describe, expect, it } from 'vitest';
import type { ClassRow } from '../types/classes.types.js';
import { toClassResponseDto } from './classes.mapper.js';

describe('toClassResponseDto', () => {
  it.each([null, 'Beginner class'])(
    'maps the contract fields and serializes dates in UTC with description %j',
    (description) => {
      const row = {
        id: 2,
        name: 'Karate',
        description,
        startsAt: new Date('2026-01-03T10:00:00.123+01:00'),
        endsAt: new Date('2026-01-03T11:00:00.456+01:00'),
        capacity: 12,
        active: false,
        createdAt: new Date('2026-01-01T10:00:00.789+01:00'),
        updatedAt: new Date('2026-01-02T10:30:00.000+01:00'),
      } satisfies ClassRow;

      const response = toClassResponseDto(row);

      expect(response).toStrictEqual({
        id: 2,
        name: 'Karate',
        description,
        startsAt: '2026-01-03T09:00:00.123Z',
        endsAt: '2026-01-03T10:00:00.456Z',
        capacity: 12,
        active: false,
        createdAt: '2026-01-01T09:00:00.789Z',
        updatedAt: '2026-01-02T09:30:00.000Z',
      });
    },
  );
});
