import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { StudentResponseDto } from '@dojomanager/contracts/students'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, expect, it, vi } from 'vitest'
import type { StudentFilter } from '../types/student-filter'
import { StudentsPage } from './students-page'

const selection = vi.hoisted(() => ({
  filter: 'all' as StudentFilter,
  select: undefined as ((filter: StudentFilter) => void) | undefined,
}))

// Server rendering cannot dispatch DOM events. Capture the filter callback
// and retain its state across renders while using the real query client.
vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>()
  const setFilter = (filter: StudentFilter) => {
    selection.filter = filter
  }

  return {
    ...react,
    useState: (initial: unknown) =>
      initial === 'all'
        ? [selection.filter, setFilter]
        : react.useState(initial),
  }
})

vi.mock('./students-filters', async (importOriginal) => {
  const { StudentsFilters } = await importOriginal<typeof import('./students-filters')>()
  return {
    StudentsFilters: (props: Parameters<typeof StudentsFilters>[0]) => {
      selection.select = props.onFilterChange
      return <StudentsFilters {...props} />
    },
  }
})

beforeEach(() => {
  selection.filter = 'all'
  selection.select = undefined
})

it('shows the selected filter list and its own count', () => {
  const client = new QueryClient()
  const active: StudentResponseDto = {
    id: 1,
    firstName: 'Ada',
    lastName: 'Lovelace',
    email: 'ada@example.com',
    active: true,
    deactivatedAt: null,
    archivedAt: null,
    createdAt: '2025-01-01T00:00:00.000Z',
    updatedAt: '2025-01-01T00:00:00.000Z',
  }
  const inactive = { ...active, id: 2, firstName: 'Grace', active: false }
  client.setQueryData(['students', 'all'], [active, inactive])
  client.setQueryData(['students', 'inactive'], [inactive])
  const render = () => renderToStaticMarkup(
    <QueryClientProvider client={client}><StudentsPage /></QueryClientProvider>,
  )

  const all = render()
  selection.select?.('inactive')
  const filtered = render()

  expect(all).toContain('aria-pressed="true">All</button>')
  expect(all).toContain('2 students')
  expect(filtered).toContain('aria-pressed="true">Inactive</button>')
  expect(filtered).toContain('1 student')
  expect(filtered).toContain('Grace Lovelace')
  expect(filtered).not.toContain('Ada Lovelace')
})
