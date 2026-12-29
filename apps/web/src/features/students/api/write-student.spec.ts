import { afterEach, describe, expect, it, vi } from 'vitest'
import { changeStudentStatus, createStudent, updateStudent } from './write-student'

const contact = { firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' }
const student = {
  id: 1,
  ...contact,
  active: true,
  deactivatedAt: null,
  archivedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

afterEach(() => vi.unstubAllGlobals())

describe('POST /api/students', () => {
  it('sends the contact details and returns the validated student', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json(student, { status: 201 }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await createStudent(contact)

    expect(result).toEqual(student)
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith('/api/students', {
      method: 'POST',
      headers: new Headers({ Accept: 'application/json', 'Content-Type': 'application/json' }),
      body: JSON.stringify(contact),
    })
  })

  it.each([
    ['malformed JSON', () => new Response('{')],
    ['missing fields', () => Response.json({ id: 1 })],
    ['invalid date', () => Response.json({ ...student, updatedAt: 'invalid' })],
  ] as const)('rejects a successful response with %s', async (_label, response) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response()))

    const result = createStudent(contact)

    await expect(result).rejects.toThrow('The student response was invalid.')
  })
})

describe('PATCH /api/students/:id', () => {
  it('sends only the supplied fields', async () => {
    const changes = { email: 'ada.lovelace@example.com' }
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ ...student, ...changes }))
    vi.stubGlobal('fetch', fetchMock)

    const result = await updateStudent(student.id, changes)

    expect(result.email).toBe(changes.email)
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith('/api/students/1', {
      method: 'PATCH',
      headers: new Headers({ Accept: 'application/json', 'Content-Type': 'application/json' }),
      body: JSON.stringify(changes),
    })
  })

  it('rejects an HTTP error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 404 })))

    const result = updateStudent(student.id, { firstName: 'Augusta' })

    await expect(result).rejects.toThrow('The student request failed (404).')
  })
})

describe.each(['deactivate', 'activate'] as const)('PATCH /api/students/:id/%s', (action) => {
  it('changes the status without a request body', async () => {
    const active = action === 'activate'
    const response = { ...student, active, deactivatedAt: active ? null : student.updatedAt }
    const fetchMock = vi.fn().mockResolvedValue(Response.json(response))
    vi.stubGlobal('fetch', fetchMock)

    const result = await changeStudentStatus(student.id, action)

    expect(result).toEqual(response)
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`/api/students/1/${action}`, {
      method: 'PATCH',
      headers: new Headers({ Accept: 'application/json' }),
      body: undefined,
    })
  })
})
