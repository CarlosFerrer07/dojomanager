import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { toLocalDateTime, toUtcDateTime } from './class-schedule'

beforeEach(() => vi.stubEnv('TZ', 'America/New_York'))
afterEach(() => vi.unstubAllEnvs())

it.each([
  ['2026-01-20T14:00:06.123Z', '2026-01-20T09:00:06.123'],
  ['2026-07-20T13:00:06.123Z', '2026-07-20T09:00:06.123'],
])('round-trips %s using the local offset on that date', (utc, local) => {
  const wallTime = toLocalDateTime(utc)
  const instant = toUtcDateTime(local)

  expect(wallTime).toBe(local)
  expect(instant).toBe(utc)
})

it('preserves the original instant in the second occurrence of a repeated local time', () => {
  const original = '2026-11-01T06:30:00.100Z'
  const local = '2026-11-01T01:30:00.1'

  const result = toUtcDateTime(local, original)

  expect(result).toBe(original)
  expect(toUtcDateTime(local)).toBe('2026-11-01T05:30:00.100Z')
})

it.each(['2026-03-08T02:30', '2026-02-30T09:00', '2026-07-20T09:00:00.1234'])(
  'rejects invalid local time %s',
  (local) => {
    const result = toUtcDateTime(local)

    expect(result).toBeUndefined()
  },
)
