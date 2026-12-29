// @vitest-environment jsdom
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StudentFormDialog } from './student-form-dialog'
import { StudentStatusDialog } from './student-status-dialog'

const contact = { firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' }
const student = {
  id: 1, ...contact, active: true, deactivatedAt: null, archivedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
}
let container: HTMLDivElement
let root: Root

beforeEach(() => {
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(() => root.unmount())
  container.remove()
  vi.unstubAllGlobals()
})

function button(text: string) {
  const found = Array.from(document.querySelectorAll('button')).find((item) => item.textContent === text)
  if (!found) throw new Error(`Button ${text} not found`)
  return found
}

async function setInput(index: number, value: string) {
  const input = document.querySelectorAll('input')[index]
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
  await act(() => {
    setter?.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('Student form dialog', () => {
  it('submits the entered contact details', async () => {
    const onCreate = vi.fn()
    await act(() => root.render(
      <StudentFormDialog pending={false} error={null} onCreate={onCreate} onUpdate={vi.fn()} onClose={vi.fn()} onRestoreFocus={vi.fn()} />,
    ))
    await setInput(0, contact.firstName)
    await setInput(1, contact.lastName)
    await setInput(2, contact.email)

    await act(async () => button('Add student').click())

    expect(onCreate).toHaveBeenCalledExactlyOnceWith(contact)
  })

  it('submits only modified fields when editing', async () => {
    const onUpdate = vi.fn()
    await act(() => root.render(
      <StudentFormDialog initialValues={contact} pending={false} error={null} onCreate={vi.fn()} onUpdate={onUpdate} onClose={vi.fn()} onRestoreFocus={vi.fn()} />,
    ))
    await setInput(2, 'new@example.com')

    await act(async () => button('Save changes').click())

    expect(onUpdate).toHaveBeenCalledExactlyOnceWith({ email: 'new@example.com' })
  })

  it('displays field errors and keeps the dialog open for invalid input', async () => {
    const onCreate = vi.fn()
    await act(() => root.render(
      <StudentFormDialog pending={false} error={null} onCreate={onCreate} onUpdate={vi.fn()} onClose={vi.fn()} onRestoreFocus={vi.fn()} />,
    ))

    await act(async () => button('Add student').click())

    expect(onCreate).not.toHaveBeenCalled()
    expect(document.querySelectorAll('[aria-invalid="true"]')).toHaveLength(3)
    expect(document.querySelector('[role="dialog"]')).not.toBeNull()
  })

  it('shows existing values and retains them when the request fails', async () => {
    await act(() => root.render(
      <StudentFormDialog initialValues={contact} pending={false} error={new Error('Request failed')} onCreate={vi.fn()} onUpdate={vi.fn()} onClose={vi.fn()} onRestoreFocus={vi.fn()} />,
    ))

    const inputs = Array.from(document.querySelectorAll('input'))

    expect(inputs.map((input) => input.value)).toEqual(['Ada', 'Lovelace', 'ada@example.com'])
    expect(document.querySelector('[role="alert"]')?.textContent).toBe('Request failed')
    expect(button('Save changes').disabled).toBe(true)
  })
})

describe.each(['activate', 'deactivate'] as const)('Student %s confirmation', (action) => {
  it('requires confirmation and keeps the dialog open on error', async () => {
    const confirm = vi.fn()
    await act(() => root.render(
      <StudentStatusDialog student={student} action={action} pending={false} error={new Error('Request failed')} onConfirm={confirm} onClose={vi.fn()} onRestoreFocus={vi.fn()} />,
    ))

    expect(confirm).not.toHaveBeenCalled()
    await act(() => button(action === 'activate' ? 'Activate' : 'Deactivate').click())

    expect(confirm).toHaveBeenCalledOnce()
    expect(document.querySelector('[role="alertdialog"]')).not.toBeNull()
    expect(document.querySelector('[role="alert"]')?.textContent).toBe('Request failed')
  })
})
