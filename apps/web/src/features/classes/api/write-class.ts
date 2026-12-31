import {
  classSchema,
  createClassSchema,
  updateClassSchema,
  type ClassId,
  type CreateClassDto,
  type UpdateClassDto,
} from '@dojomanager/contracts/classes'
import type { ClassStatusAction } from '../types/class-status-action'

async function writeClass(path: string, method: 'POST' | 'PATCH', body?: UpdateClassDto) {
  const headers = new Headers({ Accept: 'application/json' })
  if (body !== undefined) headers.set('Content-Type', 'application/json')

  const response = await fetch(`/api/classes${path}`, {
    method,
    headers,
    body: JSON.stringify(body),
  })

  if (!response.ok) throw new Error(`The class request failed (${response.status}).`)

  const json: unknown = await response.json().catch(() => undefined)
  const result = classSchema.safeParse(json)
  if (!result.success) throw new Error('The class response was invalid.')

  return result.data
}

export function createClass(values: CreateClassDto) {
  return writeClass('', 'POST', createClassSchema.parse(values))
}

export function updateClass(id: ClassId, changes: UpdateClassDto) {
  return writeClass(`/${id}`, 'PATCH', updateClassSchema.parse(changes))
}

export function changeClassStatus(id: ClassId, action: ClassStatusAction) {
  return writeClass(`/${id}/${action}`, 'PATCH')
}
