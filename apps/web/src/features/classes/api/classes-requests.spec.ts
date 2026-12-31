import { afterEach, describe, expect, it, vi } from 'vitest'
import { classFixture, classInput } from '../test/class-fixture'
import type { ClassFilter } from '../types/class-filter'
import { getClasses } from './get-classes'
import { changeClassStatus, createClass, updateClass } from './write-class'

afterEach(() => vi.unstubAllGlobals())

const listQueries: [ClassFilter, string][] = [
  ['all', '/api/classes'],
  ['active', '/api/classes?active=true'],
  ['cancelled', '/api/classes?active=false'],
]

describe('GET /classes', () => {
  it.each(listQueries)('requests the %s filter and preserves the response order', async (filter, url) => {
    const records = [{ ...classFixture, id: 8 }, classFixture]
    const fetch = vi.fn().mockResolvedValue(Response.json(records))
    vi.stubGlobal('fetch', fetch)
    const { signal } = new AbortController()

    const result = await getClasses(filter, signal)

    expect(result).toEqual(records)
    expect(fetch).toHaveBeenCalledExactlyOnceWith(url, {
      headers: { Accept: 'application/json' },
      signal,
    })
  })

  it('propagates an aborted fetch', async () => {
    const controller = new AbortController()
    const fetch = vi.fn().mockRejectedValue(new DOMException('Aborted', 'AbortError'))
    vi.stubGlobal('fetch', fetch)
    controller.abort()

    const result = getClasses('all', controller.signal)

    await expect(result).rejects.toHaveProperty('name', 'AbortError')
  })

  it.each([
    [() => new Response(null, { status: 503 }), 'The classes request failed (503).'],
    [() => Response.json([{ ...classFixture, capacity: 0 }]), 'The classes response was invalid.'],
  ])('reports list request and response errors', async (response, message) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response()))
    const { signal } = new AbortController()

    const result = getClasses('all', signal)

    await expect(result).rejects.toThrow(message)
  })
})

describe('class writes', () => {
  it.each([
    { path: '/api/classes', method: 'POST', payload: classInput, write: () => createClass(classInput) },
    { path: '/api/classes/1', method: 'PATCH', payload: { description: null }, write: () => updateClass(1, { description: null }) },
    { path: '/api/classes/1/deactivate', method: 'PATCH', write: () => changeClassStatus(1, 'deactivate') },
    { path: '/api/classes/1/activate', method: 'PATCH', write: () => changeClassStatus(1, 'activate') },
  ])('sends $method $path with the expected request body', async ({ path, method, payload, write }) => {
    const fetch = vi.fn().mockResolvedValue(Response.json(classFixture))
    vi.stubGlobal('fetch', fetch)
    const headers = new Headers({ Accept: 'application/json' })
    if (payload) headers.set('Content-Type', 'application/json')

    const result = await write()

    expect(result).toEqual(classFixture)
    expect(fetch).toHaveBeenCalledExactlyOnceWith(path, { method, headers, body: JSON.stringify(payload) })
  })

  it.each([
    [() => new Response(null, { status: 409 }), 'The class request failed (409).'],
    [() => Response.json({ ...classFixture, endsAt: 'invalid' }), 'The class response was invalid.'],
  ])('reports write request and response errors', async (response, message) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response()))

    const result = createClass(classInput)

    await expect(result).rejects.toThrow(message)
  })
})
