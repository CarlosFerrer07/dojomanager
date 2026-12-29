import type { CreateStudentDto, UpdateStudentDto } from '@dojomanager/contracts/students'
import { useId, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { changedFields, studentFields, studentFormResolver } from './student-form-validation'

const emptyStudent: CreateStudentDto = { firstName: '', lastName: '', email: '' }

interface StudentFormDialogProps {
  initialValues?: CreateStudentDto
  pending: boolean
  error: Error | null
  onCreate: (values: CreateStudentDto) => void
  onUpdate: (changes: UpdateStudentDto) => void
  onClose: () => void
  onRestoreFocus: (event: Event) => void
}

export function StudentFormDialog({
  initialValues, pending, error, onCreate, onUpdate, onClose, onRestoreFocus,
}: StudentFormDialogProps) {
  const formId = useId()
  const [noChanges, setNoChanges] = useState(false)
  const { register, handleSubmit, formState: { errors, isDirty } } = useForm<CreateStudentDto>({
    defaultValues: initialValues ?? emptyStudent,
    resolver: studentFormResolver(initialValues),
  })

  const submit = handleSubmit((values) => {
    if (!initialValues) {
      onCreate(values)
      return
    }

    const changes = changedFields(values, initialValues)
    if (Object.keys(changes).length > 0) onUpdate(changes)
    else setNoChanges(true)
  })

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent onCloseAutoFocus={onRestoreFocus}>
        <div className="space-y-1">
          <DialogTitle className="text-lg font-semibold">{initialValues ? 'Edit student' : 'Add student'}</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {initialValues ? 'Update the student’s contact information.' : 'Enter the new student’s contact information.'}
          </DialogDescription>
        </div>
        <form noValidate onSubmit={submit} onChange={() => setNoChanges(false)} className="space-y-4">
          <fieldset disabled={pending} className="space-y-4">
            {studentFields.map(({ name, label, autoComplete }) => {
              const id = `${formId}-${name}`
              const errorMessage = errors[name]?.message

              return (
                <div key={name} className="space-y-1.5">
                  <label htmlFor={id} className="block text-sm font-medium">{label}</label>
                  <Input
                    {...register(name)}
                    id={id}
                    type={name === 'email' ? 'email' : 'text'}
                    autoComplete={autoComplete}
                    aria-required="true"
                    aria-invalid={Boolean(errorMessage)}
                    aria-describedby={errorMessage ? `${id}-error` : undefined}
                  />
                  {errorMessage && <p id={`${id}-error`} className="text-sm text-destructive">{errorMessage}</p>}
                </div>
              )
            })}
          </fieldset>
          {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
          {noChanges && <p role="status" className="text-sm text-muted-foreground">No changes to save.</p>}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" disabled={pending} onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={pending || (!!initialValues && !isDirty)}>
              {pending ? 'Saving...' : initialValues ? 'Save changes' : 'Add student'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
