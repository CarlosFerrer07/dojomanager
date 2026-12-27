import { Button } from '@/components/ui/button'
import type { StudentFilter } from '../types/student-filter'

const filters = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'archived', label: 'Archived' },
] as const

type StudentsFiltersProps = {
  filter: StudentFilter
  onFilterChange: (filter: StudentFilter) => void
}

export function StudentsFilters({ filter, onFilterChange }: StudentsFiltersProps) {
  return (
    <div role="group" aria-label="Filter students" className="flex flex-wrap gap-2">
      {filters.map(({ value, label }) => (
        <Button
          key={value}
          type="button"
          variant={filter === value ? 'default' : 'outline'}
          aria-pressed={filter === value}
          onClick={() => onFilterChange(value)}
        >
          {label}
        </Button>
      ))}
    </div>
  )
}
