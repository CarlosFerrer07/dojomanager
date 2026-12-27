import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import type { StudentResponseDto } from '@dojomanager/contracts/students'
import { StudentsTable } from './students-table'

it('shows Archived for a student with an archive date', () => {
  const student: StudentResponseDto = {
    id: 1,
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    active: false,
    deactivatedAt: '2024-01-01T00:00:00.000Z',
    archivedAt: '2026-01-01T00:00:00.000Z',
    createdAt: '2023-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }

  const table = renderToStaticMarkup(<StudentsTable students={[student]} />)

  expect(table).toContain('>Archived</span>')
  expect(table).not.toContain('>Inactive</span>')
})
