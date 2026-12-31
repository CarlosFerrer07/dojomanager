import {
  createClassSchema,
  type ClassResponseDto,
  type CreateClassDto,
  type UpdateClassDto,
} from '@dojomanager/contracts/classes'
import { zodResolver } from '@hookform/resolvers/zod'
import type { Resolver } from 'react-hook-form'
import { toLocalDateTime, toUtcDateTime } from './class-schedule'

export const classFields = [
  { name: 'name', label: 'Name', type: 'text' },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'startsAt', label: 'Start', type: 'datetime-local' },
  { name: 'endsAt', label: 'End', type: 'datetime-local' },
  { name: 'capacity', label: 'Capacity', type: 'number' },
] as const

type ClassFormValues = Record<(typeof classFields)[number]['name'], string>

export function classFormDefaults(initial?: ClassResponseDto): ClassFormValues {
  if (!initial) return { name: '', description: '', startsAt: '', endsAt: '', capacity: '' }

  return {
    name: initial.name,
    description: initial.description ?? '',
    startsAt: toLocalDateTime(initial.startsAt),
    endsAt: toLocalDateTime(initial.endsAt),
    capacity: String(initial.capacity),
  }
}

const resolveClass = zodResolver(createClassSchema)

export function classFormResolver(initial?: ClassResponseDto): Resolver<ClassFormValues, unknown, CreateClassDto> {
  return async (values, context, options) => {
    const startsAt = toUtcDateTime(values.startsAt, initial?.startsAt)
    const endsAt = toUtcDateTime(values.endsAt, initial?.endsAt)
    const description = values.description === '' ? null : values.description
    const result = await resolveClass({
      name: values.name,
      description,
      startsAt: startsAt ?? '',
      endsAt: endsAt ?? '',
      capacity: Number(values.capacity),
    }, context, {
      fields: options.fields,
      names: options.names,
      criteriaMode: options.criteriaMode,
      shouldUseNativeValidation: options.shouldUseNativeValidation,
    })

    if (startsAt === undefined) {
      result.errors.startsAt = { type: 'validate', message: 'Enter a valid local start date and time.' }
    }
    if (endsAt === undefined) {
      result.errors.endsAt = { type: 'validate', message: 'Enter a valid local end date and time.' }
    }
    return result
  }
}

export function changedClassFields(values: CreateClassDto, initial: ClassResponseDto): UpdateClassDto {
  const changes: UpdateClassDto = {}
  if (values.name !== initial.name.trim()) changes.name = values.name
  if ((values.description ?? '') !== (initial.description ?? '')) {
    changes.description = values.description ?? null
  }
  if (values.startsAt !== initial.startsAt) changes.startsAt = values.startsAt
  if (values.endsAt !== initial.endsAt) changes.endsAt = values.endsAt
  if (values.capacity !== initial.capacity) changes.capacity = values.capacity
  return changes
}
