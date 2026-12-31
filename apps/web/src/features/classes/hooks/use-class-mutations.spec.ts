import { QueryClient, useMutation } from '@tanstack/react-query'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { classFixture, classInput } from '../test/class-fixture'
import { useClassMutations } from './use-class-mutations'

const queryClientContext = vi.hoisted(() => ({ client: null as QueryClient | null }))

vi.mock('@tanstack/react-query', async (importOriginal) => {
  const query = await importOriginal<typeof import('@tanstack/react-query')>()
  return { ...query, useQueryClient: () => queryClientContext.client, useMutation: vi.fn() }
})

const filters = ['all', 'active', 'cancelled'] as const
let client: QueryClient

beforeEach(() => {
  client = new QueryClient()
  queryClientContext.client = client
  for (const filter of filters) client.setQueryData(['classes', filter], [])
  client.setQueryData(['students', 'all'], [])
})

afterEach(() => {
  client.clear()
  queryClientContext.client = null
  vi.clearAllMocks()
  vi.unstubAllGlobals()
})

it.each([
  { index: 0, name: 'create', variables: classInput },
  { index: 1, name: 'update', variables: { id: 1, changes: { capacity: 8 } } },
  { index: 2, name: 'cancel', variables: { id: 1, action: 'deactivate' } },
  { index: 2, name: 'activate', variables: { id: 1, action: 'activate' } },
])('invalidates every Classes query after $name succeeds', async ({ index, variables }) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(classFixture)))
  useClassMutations()
  const [options] = vi.mocked(useMutation).mock.calls[index]
  const mutation = client.getMutationCache().build(client, options)

  await mutation.execute(variables)

  for (const filter of filters) expect(client.getQueryState(['classes', filter])?.isInvalidated).toBe(true)
  expect(client.getQueryState(['students', 'all'])?.isInvalidated).toBe(false)
})

it('keeps queries valid when the write fails', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 409 })))
  useClassMutations()
  const [options] = vi.mocked(useMutation).mock.calls[0]
  const mutation = client.getMutationCache().build(client, options)

  const result = mutation.execute(classInput)

  await expect(result).rejects.toThrow('The class request failed (409).')
  for (const filter of filters) expect(client.getQueryState(['classes', filter])?.isInvalidated).toBe(false)
})
