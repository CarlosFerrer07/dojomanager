import type { ClassResponseDto, CreateClassDto } from '@dojomanager/contracts/classes'

export const classInput = {
  name: 'Karate',
  description: 'Beginner class',
  startsAt: '2026-11-01T06:30:07.123Z',
  endsAt: '2026-11-01T07:30:00.456Z',
  capacity: 12,
} satisfies CreateClassDto

export const classFixture: ClassResponseDto = {
  ...classInput,
  id: 1,
  active: true,
  createdAt: '2026-01-01T09:00:00.000Z',
  updatedAt: '2026-01-02T09:30:00.000Z',
}
