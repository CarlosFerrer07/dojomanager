import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import type { StudentResponseDto } from '@dojomanager/contracts/students'
import { StudentsTable } from './students-table'

it.each([
  { status: 'Active', active: true, archivedAt: null, action: 'Deactivate' },
  { status: 'Inactive', active: false, archivedAt: null, action: 'Activate' },
  { status: 'Archived', active: false, archivedAt: '2026-01-01T00:00:00.000Z', action: 'Activate' },
])('shows $status with an $action action', ({ status, active, archivedAt, action }) => {
  const student: StudentResponseDto = {
    id: 1,
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    active,
    deactivatedAt: active ? null : '2024-01-01T00:00:00.000Z',
    archivedAt,
    createdAt: '2023-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }

  const table = renderToStaticMarkup(
    <StudentsTable students={[student]} onEdit={() => {}} onChangeStatus={() => {}} />,
  )

  expect(table).toContain(`>${status}</span>`)
  expect(table).toContain(`aria-label="${action} Ada Lovelace"`)
  expect(table).toContain('aria-label="Edit Ada Lovelace"')
})
