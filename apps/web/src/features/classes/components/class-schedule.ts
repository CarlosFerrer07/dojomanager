export const classDateFormat = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export const classTimeZone = classDateFormat.resolvedOptions().timeZone

export function toLocalDateTime(iso: string): string {
  const date = new Date(iso)
  const localTime = date.getTime() - date.getTimezoneOffset() * 60_000
  const wallTime = new Date(localTime).toISOString()
  return wallTime.slice(0, -1)
}

function normalizeLocalDateTime(value: string): string | undefined {
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?$/.exec(value)
  if (!match) return undefined

  const [, minutes, seconds = '00', milliseconds = ''] = match
  return `${minutes}:${seconds}.${milliseconds.padEnd(3, '0')}`
}

export function toUtcDateTime(value: string, original?: string): string | undefined {
  const normalized = normalizeLocalDateTime(value)
  if (!normalized) return undefined

  // Keep the original instant if this wall time occurs twice during a clock change.
  if (original && normalized === toLocalDateTime(original)) return original

  const date = new Date(normalized)
  if (!Number.isFinite(date.getTime())) return undefined

  const iso = date.toISOString()
  // Reject invalid calendar dates and local times skipped during a clock change.
  return toLocalDateTime(iso) === normalized ? iso : undefined
}
