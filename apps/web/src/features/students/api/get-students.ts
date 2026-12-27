import {
  studentsResponseSchema,
  type StudentsResponseDto,
} from '@dojomanager/contracts/students'

export async function getStudents(signal: AbortSignal): Promise<StudentsResponseDto> {
  const response = await fetch('/api/students', {
    headers: { Accept: 'application/json' },
    signal,
  })

  if (!response.ok) {
    throw new Error(`The students request failed (${response.status}).`)
  }

  const students = studentsResponseSchema.safeParse(await response.json())
  if (!students.success) {
    throw new Error('The students response was invalid.')
  }

  return students.data
}
