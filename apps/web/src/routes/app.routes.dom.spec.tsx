// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from '@/App'

let container: HTMLDivElement
let root: Root
let client: QueryClient

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } })
})

afterEach(async () => {
  await act(() => root.unmount())
  client.clear()
  container.remove()
  window.history.replaceState(null, '', '/')
  vi.unstubAllGlobals()
})

async function renderAt(path: string) {
  window.history.replaceState(null, '', path)
  await act(() => root.render(<QueryClientProvider client={client}><App /></QueryClientProvider>))
}

async function waitForText(text: string) {
  await vi.waitFor(async () => {
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    expect(container.querySelector('main')?.textContent).toContain(text)
  })
}

async function clickLink(label: string) {
  const link = Array.from(container.querySelectorAll('a')).find((item) => item.textContent === label)
  if (!link) throw new Error(`Link ${label} not found`)
  await act(() => link.click())
}

function activeLink() {
  return container.querySelector('nav [aria-current="page"]')?.textContent
}

it('navigates between Students and Classes and keeps the existing layout and query cache', async () => {
  const fetch = vi.fn().mockImplementation(() => Promise.resolve(Response.json([])))
  vi.stubGlobal('fetch', fetch)
  await renderAt('/')
  await waitForText('No students to display')
  const main = container.querySelector('main')
  const students = client.getQueryData(['students', 'all'])
  expect(students).toEqual([])
  expect(activeLink()).toBe('Students')

  await clickLink('Classes')
  await waitForText('No classes to display')

  expect(window.location.pathname).toBe('/classes')
  expect(activeLink()).toBe('Classes')
  expect(container.querySelector('main')).toBe(main)
  expect(client.getQueryData(['students', 'all'])).toBe(students)
  expect(client.getQueryData(['classes', 'all'])).toEqual([])

  await clickLink('Students')
  await waitForText('No students to display')

  expect(window.location.pathname).toBe('/')
  expect(activeLink()).toBe('Students')
  expect(fetch.mock.calls.map(([url]) => url)).toEqual(['/api/students', '/api/classes'])
})

it('opens Classes on a fresh load at /classes', async () => {
  const fetch = vi.fn().mockImplementation(() => Promise.resolve(Response.json([])))
  vi.stubGlobal('fetch', fetch)

  await renderAt('/classes')
  await waitForText('No classes to display')

  expect(container.querySelector('h1')?.textContent).toBe('Classes')
  expect(activeLink()).toBe('Classes')
  expect(fetch).toHaveBeenCalledExactlyOnceWith('/api/classes', expect.anything())
})

it.each(['/missing', '/classes/missing'])('shows a Not Found page at %s without an active nav item', async (path) => {
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)

  await renderAt(path)

  expect(container.querySelector('h1')?.textContent).toBe('Page not found')
  expect(activeLink()).toBeUndefined()
  expect(fetch).not.toHaveBeenCalled()
})

it('returns from Not Found to Students through its recovery link', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json([])))
  await renderAt('/missing')

  await clickLink('Back to Students')
  await waitForText('No students to display')

  expect(window.location.pathname).toBe('/')
  expect(activeLink()).toBe('Students')
})
