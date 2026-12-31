import type { ClassResponseDto } from '@dojomanager/contracts/classes'
import { CalendarCheck, CalendarX, Pencil } from 'lucide-react'
import { Tooltip } from 'radix-ui'
import type { ComponentProps } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { classDateFormat } from './class-schedule'

type ClassRowAction = (row: ClassResponseDto, trigger: HTMLButtonElement) => void

interface ClassesTableProps {
  classes: ClassResponseDto[]
  onEdit: ClassRowAction
  onChangeStatus: ClassRowAction
}

function ActionButton({ label, ...props }: ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label={label} aria-haspopup="dialog" {...props} />
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content sideOffset={4} className="z-40 rounded-md bg-foreground px-2 py-1 text-xs text-background">
          {label}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}

export function ClassesTable({ classes, onEdit, onChangeStatus }: ClassesTableProps) {
  return (
    <Tooltip.Provider>
      <Table aria-label="Classes" className="min-w-[42rem]">
        <TableHeader className="bg-muted/55">
          <TableRow>
            <TableHead scope="col" className="pl-5">ID</TableHead>
            <TableHead scope="col">Name</TableHead>
            <TableHead scope="col">Start</TableHead>
            <TableHead scope="col">End</TableHead>
            <TableHead scope="col">Capacity</TableHead>
            <TableHead scope="col">Status</TableHead>
            <TableHead scope="col" className="pr-5">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {classes.map((row) => {
            const statusAction = row.active ? 'Cancel' : 'Activate'
            const StatusIcon = row.active ? CalendarX : CalendarCheck

            return (
              <TableRow key={row.id}>
                <TableCell className="py-3.5 pl-5 text-muted-foreground tabular-nums">{row.id}</TableCell>
                <TableCell className="max-w-56 font-medium whitespace-normal break-words">{row.name}</TableCell>
                <TableCell className="text-muted-foreground">
                  <time dateTime={row.startsAt}>{classDateFormat.format(new Date(row.startsAt))}</time>
                </TableCell>
                <TableCell className="text-muted-foreground">
                  <time dateTime={row.endsAt}>{classDateFormat.format(new Date(row.endsAt))}</time>
                </TableCell>
                <TableCell className="tabular-nums">{row.capacity}</TableCell>
                <TableCell>
                  <Badge variant="secondary" className={row.active ? 'bg-primary/10 text-primary' : undefined}>
                    {row.active ? 'Active' : 'Cancelled'}
                  </Badge>
                </TableCell>
                <TableCell className="pr-5">
                  <div className="flex gap-1">
                    <ActionButton label={`Edit ${row.name}`} onClick={(event) => onEdit(row, event.currentTarget)}>
                      <Pencil aria-hidden="true" />
                    </ActionButton>
                    <ActionButton
                      label={`${statusAction} ${row.name}`}
                      className={row.active ? 'text-destructive' : 'text-primary'}
                      onClick={(event) => onChangeStatus(row, event.currentTarget)}
                    >
                      <StatusIcon aria-hidden="true" />
                    </ActionButton>
                  </div>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Tooltip.Provider>
  )
}
