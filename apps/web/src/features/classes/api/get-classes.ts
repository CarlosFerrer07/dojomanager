import { classesResponseSchema, type ClassesResponseDto } from '@dojomanager/contracts/classes'
import type { ClassFilter } from '../types/class-filter'

export async function getClasses(filter: ClassFilter, signal: AbortSignal): Promise<ClassesResponseDto> {
  const query = filter === 'all' ? '' : `?active=${filter === 'active'}`
  const response = await fetch(`/api/classes${query}`, {
    headers: { Accept: 'application/json' },
    signal,
  })

  if (!response.ok) throw new Error(`The classes request failed (${response.status}).`)

  const classes = classesResponseSchema.safeParse(await response.json())
  if (!classes.success) throw new Error('The classes response was invalid.')

  return classes.data
}
