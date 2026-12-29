import { CircleAlert, UsersRound } from 'lucide-react'
import { useRef, useState } from 'react'
import type { StudentResponseDto } from '@dojomanager/contracts/students'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useStudentMutations } from '../hooks/use-student-mutations'
import { useStudents } from '../hooks/use-students'
import type { StudentFilter } from '../types/student-filter'
import { StudentFormDialog } from './student-form-dialog'
import { StudentStatusDialog } from './student-status-dialog'
import { StudentsFilters } from './students-filters'
import { StudentsTable } from './students-table'

type StudentDialog =
  | { kind: 'create' }
  | { kind: 'edit'; student: StudentResponseDto }
  | { kind: 'status'; student: StudentResponseDto; action: 'activate' | 'deactivate' }

export function StudentsPage() {
  const [filter, setFilter] = useState<StudentFilter>('all')
  const [dialog, setDialog] = useState<StudentDialog | null>(null)
  const [feedback, setFeedback] = useState('')
  const triggerRef = useRef<HTMLButtonElement>(null)
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const writing = useRef(false)
  const studentsQuery = useStudents(filter)
  const { create, update, changeStatus } = useStudentMutations()
  const { data: students } = studentsQuery
  const pending = create.isPending || update.isPending || changeStatus.isPending
  const studentToEdit = dialog?.kind === 'edit' ? dialog.student : undefined

  function openDialog(next: StudentDialog, trigger: HTMLButtonElement) {
    if (writing.current) return
    triggerRef.current = trigger
    setFeedback('')
    create.reset()
    update.reset()
    changeStatus.reset()
    setDialog(next)
  }

  function closeDialog() {
    if (!writing.current) setDialog(null)
  }

  function restoreFocus(event: Event) {
    event.preventDefault()
    const trigger = triggerRef.current
    if (trigger?.isConnected) trigger.focus()
    else addButtonRef.current?.focus()
  }

  function save(mutate: (callbacks: { onSuccess: () => void; onSettled: () => void }) => void, message: string) {
    if (writing.current) return
    writing.current = true
    mutate({
      onSuccess: () => {
        setFeedback(message)
        setDialog(null)
      },
      onSettled: () => { writing.current = false },
    })
  }

  return (
    <section aria-labelledby="students-title" className="mx-auto max-w-6xl">
      <header className="mb-7 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 id="students-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">Students</h1>
          {students && (
            <p className="mt-2 text-sm text-muted-foreground">
              {students.length} {students.length === 1 ? 'student' : 'students'}
            </p>
          )}
        </div>
        <Button
          ref={addButtonRef}
          aria-haspopup="dialog"
          onClick={(event) => openDialog({ kind: 'create' }, event.currentTarget)}
        >
          Add student
        </Button>
      </header>

      <div role="status" className={feedback ? 'mb-4 text-sm text-primary' : 'sr-only'}>{feedback}</div>

      <div className="mb-4">
        <StudentsFilters filter={filter} onFilterChange={setFilter} />
      </div>

      <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
        <StudentsContent
          query={studentsQuery}
          onEdit={(student, trigger) => openDialog({ kind: 'edit', student }, trigger)}
          onChangeStatus={(student, trigger) => openDialog({
            kind: 'status',
            student,
            action: student.active && student.archivedAt === null ? 'deactivate' : 'activate',
          }, trigger)}
        />
      </div>

      {dialog?.kind === 'status' && (
        <StudentStatusDialog
          student={dialog.student}
          action={dialog.action}
          pending={pending}
          error={changeStatus.error}
          onConfirm={() => save(
            (callbacks) => changeStatus.mutate({ id: dialog.student.id, action: dialog.action }, callbacks),
            dialog.action === 'activate' ? 'Student activated.' : 'Student deactivated.',
          )}
          onClose={closeDialog}
          onRestoreFocus={restoreFocus}
        />
      )}
      {dialog && dialog.kind !== 'status' && (
        <StudentFormDialog
          initialValues={studentToEdit && {
            firstName: studentToEdit.firstName,
            lastName: studentToEdit.lastName,
            email: studentToEdit.email,
          }}
          pending={pending}
          error={dialog.kind === 'edit' ? update.error : create.error}
          onCreate={(values) => save((callbacks) => create.mutate(values, callbacks), 'Student added.')}
          onUpdate={(changes) => {
            if (dialog.kind === 'edit') {
              save((callbacks) => update.mutate({ id: dialog.student.id, changes }, callbacks), 'Student updated.')
            }
          }}
          onClose={closeDialog}
          onRestoreFocus={restoreFocus}
        />
      )}
    </section>
  )
}

type StudentRowActions = Pick<React.ComponentProps<typeof StudentsTable>, 'onEdit' | 'onChangeStatus'>

function StudentsContent({ query, onEdit, onChangeStatus }: StudentRowActions & { query: ReturnType<typeof useStudents> }) {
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
    return <StudentsTable students={students} onEdit={onEdit} onChangeStatus={onChangeStatus} />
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
