import type { ClassResponseDto, CreateClassDto, UpdateClassDto } from '@dojomanager/contracts/classes'
import { useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { changedClassFields, classFields, classFormDefaults, classFormResolver } from './class-form-validation'
import { classTimeZone } from './class-schedule'

interface ClassFormDialogProps {
  initial?: ClassResponseDto
  pending: boolean
  error: Error | null
  onCreate: (values: CreateClassDto) => void
  onUpdate: (changes: UpdateClassDto) => void
  onClose: () => void
  onRestoreFocus: (event: Event) => void
}

export function ClassFormDialog({
  initial, pending, error, onCreate, onUpdate, onClose, onRestoreFocus,
}: ClassFormDialogProps) {
  const formId = useId()
  const [noChanges, setNoChanges] = useState(false)
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm({
    defaultValues: classFormDefaults(initial),
    resolver: classFormResolver(initial),
  })

  const submit = handleSubmit((values) => {
    if (!initial) {
      onCreate(values)
      return
    }

    const changes = changedClassFields(values, initial)
    if (Object.keys(changes).length > 0) onUpdate(changes)
    else setNoChanges(true)
  })

  const submitLabel = initial ? 'Save changes' : 'Add class'
  const zoneId = `${formId}-zone`

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent onCloseAutoFocus={onRestoreFocus}>
        <div className="space-y-1">
          <DialogTitle className="text-lg font-semibold">{initial ? 'Edit class' : 'Add class'}</DialogTitle>
          <DialogDescription id={zoneId} className="text-sm text-muted-foreground">
            Enter dates and times in {classTimeZone}.
          </DialogDescription>
        </div>
        <form noValidate onSubmit={submit} onChange={() => setNoChanges(false)} className="space-y-4">
          <fieldset disabled={pending} className="space-y-4">
            {classFields.map(({ name, label, type }) => {
              const id = `${formId}-${name}`
              const errorMessage = errors[name]?.message
              const describedBy = [
                type === 'datetime-local' ? zoneId : '',
                errorMessage ? `${id}-error` : '',
              ].filter(Boolean).join(' ')
              const fieldProps = {
                ...register(name),
                id,
                'aria-invalid': Boolean(errorMessage),
                'aria-describedby': describedBy || undefined,
              }

              return (
                <div key={name} className="space-y-1.5">
                  <label htmlFor={id} className="block text-sm font-medium">{label}</label>
                  {type === 'textarea' ? (
                    <textarea
                      {...fieldProps}
                      rows={2}
                      className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm"
                    />
                  ) : (
                    <Input
                      {...fieldProps}
                      type={type}
                      aria-required="true"
                      step={type === 'datetime-local' ? '0.001' : undefined}
                      min={type === 'number' ? 1 : undefined}
                    />
                  )}
                  {errorMessage && <p id={`${id}-error`} className="text-sm text-destructive">{errorMessage}</p>}
                </div>
              )
            })}
          </fieldset>
          {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
          {noChanges && <p role="status" className="text-sm text-muted-foreground">No changes to save.</p>}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" disabled={pending} onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={pending || (!!initial && !isDirty)}>
              {pending ? 'Saving...' : submitLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
