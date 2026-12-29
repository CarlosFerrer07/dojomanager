import { zodResolver } from '@hookform/resolvers/zod'
import {
  createStudentSchema,
  updateStudentSchema,
  type CreateStudentDto,
  type UpdateStudentDto,
} from '@dojomanager/contracts/students'
import type { Resolver } from 'react-hook-form'

export const studentFields = [
  { name: 'firstName', label: 'First name', autoComplete: 'given-name' },
  { name: 'lastName', label: 'Last name', autoComplete: 'family-name' },
  { name: 'email', label: 'Email', autoComplete: 'email' },
] as const

const resolveCreate = zodResolver(createStudentSchema)
const resolveUpdate = zodResolver(updateStudentSchema)

export function changedFields(values: CreateStudentDto, initialValues: CreateStudentDto): UpdateStudentDto {
  const changes: UpdateStudentDto = {}
  for (const { name } of studentFields) {
    if (values[name] !== initialValues[name]) changes[name] = values[name]
  }
  return changes
}

export function studentFormResolver(initialValues?: CreateStudentDto): Resolver<CreateStudentDto> {
  if (!initialValues) return resolveCreate

  return async (values, context, options) => {
    const changes = changedFields(values, initialValues)
    if (Object.keys(changes).length === 0) return { values, errors: {} }

    const result = await resolveUpdate(changes, context, {
      fields: options.fields,
      names: options.names,
      criteriaMode: options.criteriaMode,
      shouldUseNativeValidation: options.shouldUseNativeValidation,
    })
    if (Object.keys(result.errors).length > 0) return { values: {}, errors: result.errors }
    return { values: { ...initialValues, ...result.values }, errors: {} }
  }
}
