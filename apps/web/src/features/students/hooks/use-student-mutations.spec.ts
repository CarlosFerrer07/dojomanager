import { QueryClient, useMutation } from '@tanstack/react-query'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { createStudent, updateStudent, changeStudentStatus } from '../api/write-student'
import { useStudentMutations } from './use-student-mutations'

const queryClientContext = vi.hoisted(() => ({ client: null as QueryClient | null }))

vi.mock('@tanstack/react-query', async (importOriginal) => {
  const query = await importOriginal<typeof import('@tanstack/react-query')>()
  return {
    ...query,
    useQueryClient: () => queryClientContext.client,
    useMutation: vi.fn(),
  }
})

const filters = ['all', 'active', 'inactive', 'archived'] as const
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

let client: QueryClient

beforeEach(() => {
  client = new QueryClient()
  queryClientContext.client = client
  for (const filter of filters) client.setQueryData(['students', filter], [])
  client.setQueryData(['other'], [])
})

afterEach(() => {
  client.clear()
  queryClientContext.client = null
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

const operations = [
  { index: 0, name: createStudent.name, variables: contact },
  { index: 1, name: updateStudent.name, variables: { id: 1, changes: { email: 'new@example.com' } } },
  { index: 2, name: changeStudentStatus.name, variables: { id: 1, action: 'deactivate' } },
]

it.each(operations)('invalidates every student filter after $name succeeds', async ({ index, variables }) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(student)))
  useStudentMutations()
  const [options] = vi.mocked(useMutation).mock.calls[index]
  const mutation = client.getMutationCache().build(client, options)

  await mutation.execute(variables)

  for (const filter of filters) {
    expect(client.getQueryState(['students', filter])?.isInvalidated).toBe(true)
  }
  expect(client.getQueryState(['other'])?.isInvalidated).toBe(false)
})

it('keeps the cached filters valid when the request fails', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 500 })))
  useStudentMutations()
  const [options] = vi.mocked(useMutation).mock.calls[0]
  const mutation = client.getMutationCache().build(client, options)

  const result = mutation.execute(contact)

  await expect(result).rejects.toThrow('The student request failed (500).')
  for (const filter of filters) {
    expect(client.getQueryState(['students', filter])?.isInvalidated).toBe(false)
  }
})
