import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/dialog'
import type { StudentResponseDto } from '@dojomanager/contracts/students'

interface StudentStatusDialogProps {
  student: StudentResponseDto
  action: 'activate' | 'deactivate'
  pending: boolean
  error: Error | null
  onConfirm: () => void
  onClose: () => void
  onRestoreFocus: (event: Event) => void
}

export function StudentStatusDialog({
  student, action, pending, error, onConfirm, onClose, onRestoreFocus,
}: StudentStatusDialogProps) {
  const deactivate = action === 'deactivate'
  const label = deactivate ? 'Deactivate' : 'Activate'

  return (
    <AlertDialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <AlertDialogContent onCloseAutoFocus={onRestoreFocus}>
        <div className="space-y-1">
          <AlertDialogTitle className="text-lg font-semibold">{label} student?</AlertDialogTitle>
          <AlertDialogDescription className="text-sm break-words text-muted-foreground">
            {label} {student.firstName} {student.lastName}?
          </AlertDialogDescription>
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AlertDialogCancel asChild>
            <Button variant="outline" disabled={pending}>Cancel</Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              variant={deactivate ? 'destructive' : 'default'}
              disabled={pending}
              onClick={(event) => {
                event.preventDefault()
                onConfirm()
              }}
            >
              {pending ? 'Saving...' : label}
            </Button>
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  )
}
