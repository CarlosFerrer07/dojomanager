import { CircleAlert, UsersRound } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useStudents } from '../hooks/use-students'
import type { StudentFilter } from '../types/student-filter'
import { StudentsFilters } from './students-filters'
import { StudentsTable } from './students-table'

export function StudentsPage() {
  const [filter, setFilter] = useState<StudentFilter>('all')
  const studentsQuery = useStudents(filter)
  const { data: students } = studentsQuery

  return (
    <section aria-labelledby="students-title" className="mx-auto max-w-6xl">
      <header className="mb-7">
        <h1 id="students-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">Students</h1>
        {students && (
          <p className="mt-2 text-sm text-muted-foreground">
            {students.length} {students.length === 1 ? 'student' : 'students'}
          </p>
        )}
      </header>

      <div className="mb-4">
        <StudentsFilters filter={filter} onFilterChange={setFilter} />
      </div>

      <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
        <StudentsContent query={studentsQuery} />
      </div>
    </section>
  )
}

function StudentsContent({ query }: { query: ReturnType<typeof useStudents> }) {
  const { data: students, isPending, isError, isFetching, refetch } = query

  if (isPending) {
    return (
      <div role="status" className="space-y-4 p-5">
        <span className="sr-only">Loading students...</span>
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  if (isError && !students) {
    return (
      <div role="alert" className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
        <CircleAlert aria-hidden="true" className="size-6 text-destructive" />
        <h2 className="font-semibold">Unable to load students</h2>
        <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
          {isFetching ? 'Retrying...' : 'Try again'}
        </Button>
      </div>
    )
  }

  if (students?.length) {
    return <StudentsTable students={students} />
  }

  return (
    <div role="status" className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
      <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
        <UsersRound aria-hidden="true" className="size-5" />
      </span>
      <h2 className="font-semibold">No students to display</h2>
    </div>
  )
}
