import type { ClassResponseDto } from '@dojomanager/contracts/classes'
import { CalendarDays, CircleAlert } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useClassMutations } from '../hooks/use-class-mutations'
import { useClasses } from '../hooks/use-classes'
import type { ClassFilter } from '../types/class-filter'
import { ClassFormDialog } from './class-form-dialog'
import { classTimeZone } from './class-schedule'
import { ClassStatusDialog } from './class-status-dialog'
import { ClassesTable } from './classes-table'

const filters = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'cancelled', label: 'Cancelled' },
] as const

type ClassDialog =
  | { kind: 'create' }
  | { kind: 'edit' | 'status'; row: ClassResponseDto }

export function ClassesPage() {
  const [filter, setFilter] = useState<ClassFilter>('all')
  const [dialog, setDialog] = useState<ClassDialog | null>(null)
  const [feedback, setFeedback] = useState('')
  const triggerRef = useRef<HTMLButtonElement>(null)
  const addButtonRef = useRef<HTMLButtonElement>(null)
  const writing = useRef(false)
  const query = useClasses(filter)
  const { data: classes } = query
  const { create, update, changeStatus } = useClassMutations()
  const pending = create.isPending || update.isPending || changeStatus.isPending
  const statusAction = dialog?.kind === 'status' && dialog.row.active ? 'deactivate' : 'activate'

  function openDialog(next: ClassDialog, trigger: HTMLButtonElement) {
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

  async function save(write: () => Promise<unknown>, message: string) {
    if (writing.current) return
    writing.current = true
    try {
      await write()
      setFeedback(message)
      setDialog(null)
    } catch {
      // The mutation error is displayed in the open dialog.
    } finally {
      writing.current = false
    }
  }

  return (
    <section aria-labelledby="classes-title" className="mx-auto max-w-6xl">
      <header className="mb-7 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 id="classes-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">Classes</h1>
          {classes && (
            <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
              {classes.length} {classes.length === 1 ? 'class' : 'classes'}
            </p>
          )}
        </div>
        <Button
          ref={addButtonRef}
          aria-haspopup="dialog"
          onClick={(event) => openDialog({ kind: 'create' }, event.currentTarget)}
        >
          Add class
        </Button>
      </header>

      <div role="status" className={feedback ? 'mb-4 text-sm text-primary' : 'sr-only'}>{feedback}</div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filter classes" className="flex flex-wrap gap-2">
          {filters.map(({ value, label }) => (
            <Button
              key={value}
              type="button"
              variant={filter === value ? 'default' : 'outline'}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              {label}
            </Button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">Time zone: {classTimeZone}</p>
      </div>

      <div className="overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm">
        <ClassesContent
          query={query}
          onEdit={(row, trigger) => openDialog({ kind: 'edit', row }, trigger)}
          onChangeStatus={(row, trigger) => openDialog({ kind: 'status', row }, trigger)}
        />
      </div>

      {dialog?.kind === 'status' && (
        <ClassStatusDialog
          row={dialog.row}
          action={statusAction}
          pending={pending}
          error={changeStatus.error}
          onConfirm={() => void save(
            () => changeStatus.mutateAsync({ id: dialog.row.id, action: statusAction }),
            statusAction === 'activate' ? 'Class activated.' : 'Class cancelled.',
          )}
          onClose={closeDialog}
          onRestoreFocus={restoreFocus}
        />
      )}
      {dialog && dialog.kind !== 'status' && (
        <ClassFormDialog
          initial={dialog.kind === 'edit' ? dialog.row : undefined}
          pending={pending}
          error={dialog.kind === 'edit' ? update.error : create.error}
          onCreate={(values) => void save(() => create.mutateAsync(values), 'Class added.')}
          onUpdate={(changes) => {
            if (dialog.kind === 'edit') {
              void save(() => update.mutateAsync({ id: dialog.row.id, changes }), 'Class updated.')
            }
          }}
          onClose={closeDialog}
          onRestoreFocus={restoreFocus}
        />
      )}
    </section>
  )
}

type ClassesContentProps = Pick<React.ComponentProps<typeof ClassesTable>, 'onEdit' | 'onChangeStatus'> & {
  query: ReturnType<typeof useClasses>
}

function ClassesContent({ query, onEdit, onChangeStatus }: ClassesContentProps) {
  const { data: classes, isError, isFetching, isPending, refetch } = query

  if (isPending) {
    return (
      <div role="status" className="space-y-4 p-5">
        <span className="sr-only">Loading classes...</span>
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  if (isError && !classes) {
    return (
      <div role="alert" className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
        <CircleAlert aria-hidden="true" className="size-6 text-destructive" />
        <h2 className="font-semibold">Unable to load classes</h2>
        <Button variant="outline" disabled={isFetching} onClick={() => void refetch()}>
          {isFetching ? 'Retrying...' : 'Try again'}
        </Button>
      </div>
    )
  }

  if (classes?.length) {
    return <ClassesTable classes={classes} onEdit={onEdit} onChangeStatus={onChangeStatus} />
  }

  return (
    <div role="status" className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
      <span className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
        <CalendarDays aria-hidden="true" className="size-5" />
      </span>
      <h2 className="font-semibold">No classes to display</h2>
    </div>
  )
}
