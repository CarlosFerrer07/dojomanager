import type { Student } from '../types/student'

export async function getStudents(signal: AbortSignal): Promise<Student[]> {
  const response = await fetch('/api/students', {
    headers: { Accept: 'application/json' },
    signal,
  })

  if (!response.ok) {
    throw new Error(`The students request failed (${response.status}).`)
  }

  const students: Student[] = await response.json()
  if (!Array.isArray(students)) {
    throw new Error('The students response was invalid.')
  }

  return students
}
