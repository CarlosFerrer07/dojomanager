// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { classFixture, classInput } from '../test/class-fixture'
import { toLocalDateTime } from './class-schedule'
import { ClassesPage } from './classes-page'

const cancelled = { ...classFixture, id: 2, active: false, name: 'Judo' }
let container: HTMLDivElement
let root: Root
let client: QueryClient

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
})

afterEach(async () => {
  await act(() => root.unmount())
  client.clear()
  container.remove()
  vi.unstubAllGlobals()
})

function button(name: string) {
  const scope = document.querySelector('[role="dialog"], [role="alertdialog"]') ?? document
  const found = Array.from(scope.querySelectorAll('button'))
    .find((item) => (item.getAttribute('aria-label') ?? item.textContent) === name)
  if (!found) throw new Error(`Button ${name} not found`)
  return found
}

async function click(name: string) {
  await act(() => button(name).click())
}

function input(label: string) {
  const fieldLabel = Array.from(document.querySelectorAll('label')).find((item) => item.textContent === label)
  if (!(fieldLabel?.control instanceof HTMLInputElement)) throw new Error(`Input ${label} not found`)
  return fieldLabel.control
}

async function setInput(label: string, value: string) {
  const field = input(label)
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  await act(() => {
    setter?.call(field, value)
    field.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

async function render() {
  await act(() => root.render(<QueryClientProvider client={client}><ClassesPage /></QueryClientProvider>))
}

async function waitFor(assertion: () => void) {
  await vi.waitFor(async () => {
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
    assertion()
  })
}

describe('Classes list', () => {
  it('switches filters, keeps API order and shows the matching count', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json([cancelled, classFixture]))
      .mockResolvedValueOnce(Response.json([classFixture]))
      .mockResolvedValueOnce(Response.json([cancelled]))
    vi.stubGlobal('fetch', fetch)
    await render()

    await waitFor(() => expect(container.textContent).toContain('2 classes'))
    expect(Array.from(container.querySelectorAll<HTMLTableRowElement>('tbody tr')).map((row) => row.cells[1].textContent))
      .toEqual(['Judo', 'Karate'])
    await click('Active')
    await waitFor(() => expect(container.querySelector('tbody')?.textContent).toContain('Karate'))
    expect(container.querySelector('tbody')?.textContent).not.toContain('Judo')
    expect(button('Active').getAttribute('aria-pressed')).toBe('true')
    await click('Cancelled')
    await waitFor(() => expect(container.querySelector('tbody')?.textContent).toContain('Judo'))

    expect(container.textContent).toContain('1 class')
    expect(container.textContent).toContain('Time zone')
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      '/api/classes', '/api/classes?active=true', '/api/classes?active=false',
    ])
    expect(button('Cancelled').getAttribute('aria-pressed')).toBe('true')
    expect(button('Activate Judo')).toBeDefined()
  })

  it('renders loading, request error and the empty state after retry', async () => {
    let respond: (value: Response) => void = () => {}
    const fetch = vi.fn()
      .mockReturnValueOnce(new Promise<Response>((resolve) => { respond = resolve }))
      .mockResolvedValueOnce(Response.json([]))
    vi.stubGlobal('fetch', fetch)

    await render()
    expect(container.textContent).toContain('Loading classes...')
    await act(() => respond(new Response(null, { status: 503 })))
    await waitFor(() => expect(container.querySelector('[role="alert"]')?.textContent).toContain('Unable to load classes'))
    await click('Try again')

    await waitFor(() => expect(container.textContent).toContain('No classes to display'))
    expect(container.textContent).toContain('0 classes')
  })
})

describe('Class form', () => {
  it('submits local date fields as UTC when adding a class', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json([]))
      .mockResolvedValueOnce(Response.json(classFixture, { status: 201 }))
      .mockResolvedValueOnce(Response.json([classFixture]))
    vi.stubGlobal('fetch', fetch)
    await render()
    await click('Add class')
    await setInput('Name', ' Karate ')
    await setInput('Start', toLocalDateTime(classInput.startsAt))
    await setInput('End', toLocalDateTime(classInput.endsAt))
    await setInput('Capacity', '12')

    await click('Add class')

    await waitFor(() => expect(container.textContent).toContain('Class added.'))
    expect(fetch).toHaveBeenNthCalledWith(2, '/api/classes', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ ...classInput, description: null }),
    }))
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('rejects invalid capacity and a reversed schedule without making a write', async () => {
    const fetch = vi.fn().mockResolvedValue(Response.json([]))
    vi.stubGlobal('fetch', fetch)
    await render()
    await click('Add class')
    await setInput('Name', classInput.name)
    await setInput('Start', toLocalDateTime(classInput.endsAt))
    await setInput('End', toLocalDateTime(classInput.startsAt))
    await setInput('Capacity', '2147483648')

    await click('Add class')

    expect(input('Capacity').getAttribute('aria-invalid')).toBe('true')
    await setInput('Capacity', '12')
    await click('Add class')
    expect(input('End').getAttribute('aria-invalid')).toBe('true')
    expect(document.body.textContent).toContain('End date must be after start date')
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('skips an effectively unchanged edit and preserves both dates in a later patch', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json([classFixture]))
      .mockResolvedValueOnce(Response.json({ ...classFixture, name: 'Karate advanced' }))
      .mockResolvedValueOnce(Response.json([{ ...classFixture, name: 'Karate advanced' }]))
    vi.stubGlobal('fetch', fetch)
    await render()
    await waitFor(() => expect(container.textContent).toContain('Karate'))
    await click('Edit Karate')
    expect(button('Save changes').disabled).toBe(true)
    expect(input('Start').value).toBe(toLocalDateTime(classInput.startsAt))
    expect(input('End').value).toBe(toLocalDateTime(classInput.endsAt))
    await setInput('Name', ' Karate ')

    await click('Save changes')

    expect(document.body.textContent).toContain('No changes to save.')
    expect(fetch).toHaveBeenCalledTimes(1)
    await setInput('Name', 'Karate advanced')
    await click('Save changes')
    await waitFor(() => expect(container.textContent).toContain('Class updated.'))
    expect(fetch).toHaveBeenNthCalledWith(2, '/api/classes/1', expect.objectContaining({
      method: 'PATCH',
      body: JSON.stringify({ name: 'Karate advanced' }),
    }))
  })
})

describe.each([
  { row: classFixture, label: 'Cancel', endpoint: '/api/classes/1/deactivate' },
  { row: cancelled, label: 'Activate', endpoint: '/api/classes/2/activate' },
])('$label class confirmation', ({ row, label, endpoint }) => {
  it('waits for confirmation and keeps the dialog open when the request fails', async () => {
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json([row]))
      .mockResolvedValueOnce(new Response(null, { status: 409 }))
    vi.stubGlobal('fetch', fetch)
    await render()
    await waitFor(() => expect(container.textContent).toContain(row.name))

    await click(`${label} ${row.name}`)

    expect(document.querySelector('[role="alertdialog"]')).not.toBeNull()
    expect(fetch).toHaveBeenCalledTimes(1)
    await click(`${label} class`)
    await waitFor(() => expect(document.querySelector('[role="alert"]')?.textContent).toContain('(409)'))
    expect(fetch).toHaveBeenNthCalledWith(2, endpoint, expect.objectContaining({ method: 'PATCH' }))
    expect(document.querySelector('[role="alertdialog"]')).not.toBeNull()
  })
})
