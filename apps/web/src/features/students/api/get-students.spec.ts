import { afterEach, describe, expect, it, vi } from 'vitest'
import { getStudents } from './get-students'

const student = {
  id: 1,
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  active: true,
  deactivatedAt: null,
  archivedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

afterEach(() => vi.unstubAllGlobals())

describe('GET /api/students', () => {
  it.each([{ students: [student] }, { students: [] }])(
    'returns a valid list $students',
    async ({ students }) => {
      const fetchMock = vi.fn().mockResolvedValue(Response.json(students))
      vi.stubGlobal('fetch', fetchMock)
      const signal = new AbortController().signal

      const result = await getStudents('all', signal)

      expect(result).toEqual(students)
      expect(fetchMock).toHaveBeenCalledWith('/api/students', {
        headers: { Accept: 'application/json' },
        signal,
      })
    },
  )

  it.each([
    ['active', '/api/students?active=true'],
    ['inactive', '/api/students?active=false'],
    ['archived', '/api/students?archived=true'],
  ] as const)('requests the %s list', async (filter, url) => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json([]))
    vi.stubGlobal('fetch', fetchMock)
    const signal = new AbortController().signal

    await getStudents(filter, signal)

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(url, {
      headers: { Accept: 'application/json' },
      signal,
    })
  })

  it.each(
    [
      {},
      [null],
      [{ ...student, updatedAt: 'invalid' }],
      [{ ...student, archivedAt: undefined }],
    ].map((body) => ({ body })),
  )('rejects malformed JSON data $body', async ({ body }) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(body)))

    const result = getStudents('all', new AbortController().signal)

    await expect(result).rejects.toThrow('The students response was invalid.')
  })

  it('rejects an HTTP error', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 500 })),
    )

    const result = getStudents('all', new AbortController().signal)

    await expect(result).rejects.toThrow('The students request failed (500).')
  })
})
