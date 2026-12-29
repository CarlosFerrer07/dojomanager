import {
  studentSchema,
  type CreateStudentDto,
  type StudentId,
  type UpdateStudentDto,
} from '@dojomanager/contracts/students'

async function writeStudent(path: string, method: 'POST' | 'PATCH', body?: UpdateStudentDto) {
  const headers = new Headers({ Accept: 'application/json' })
  if (body !== undefined) headers.set('Content-Type', 'application/json')

  const response = await fetch(`/api/students${path}`, {
    method,
    headers,
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    throw new Error(`The student request failed (${response.status}).`)
  }

  const json: unknown = await response.json().catch(() => undefined)
  const student = studentSchema.safeParse(json)
  if (!student.success) {
    throw new Error('The student response was invalid.')
  }

  return student.data
}

export function createStudent(student: CreateStudentDto) {
  return writeStudent('', 'POST', student)
}

export function updateStudent(id: StudentId, changes: UpdateStudentDto) {
  return writeStudent(`/${id}`, 'PATCH', changes)
}

export function changeStudentStatus(id: StudentId, action: 'activate' | 'deactivate') {
  return writeStudent(`/${id}/${action}`, 'PATCH')
}
