import type { ClassResponseDto } from '@dojomanager/contracts/classes'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/components/ui/dialog'
import type { ClassStatusAction } from '../types/class-status-action'

interface ClassStatusDialogProps {
  row: ClassResponseDto
  action: ClassStatusAction
  pending: boolean
  error: Error | null
  onConfirm: () => void
  onClose: () => void
  onRestoreFocus: (event: Event) => void
}

export function ClassStatusDialog({
  row, action, pending, error, onConfirm, onClose, onRestoreFocus,
}: ClassStatusDialogProps) {
  const cancelling = action === 'deactivate'
  const label = cancelling ? 'Cancel' : 'Activate'

  return (
    <AlertDialog open onOpenChange={(open) => { if (!open) onClose() }}>
      <AlertDialogContent onCloseAutoFocus={onRestoreFocus}>
        <div className="space-y-1">
          <AlertDialogTitle className="text-lg font-semibold">{label} class?</AlertDialogTitle>
          <AlertDialogDescription className="text-sm break-words text-muted-foreground">
            {label} {row.name}?
          </AlertDialogDescription>
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error.message}</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AlertDialogCancel asChild>
            <Button variant="outline" disabled={pending}>Go back</Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button
              variant={cancelling ? 'destructive' : 'default'}
              disabled={pending}
              onClick={(event) => {
                event.preventDefault()
                if (!pending) onConfirm()
              }}
            >
              {pending ? 'Saving...' : `${label} class`}
            </Button>
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  )
}
