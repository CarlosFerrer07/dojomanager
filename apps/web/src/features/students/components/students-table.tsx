import { Pencil, UserCheck, UserMinus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { StudentResponseDto } from '@dojomanager/contracts/students'

const joinedDate = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

function getStudentStatus(student: StudentResponseDto) {
  if (student.archivedAt !== null) {
    return 'Archived'
  }

  return student.active ? 'Active' : 'Inactive'
}

interface StudentsTableProps {
  students: StudentResponseDto[]
  onEdit: (student: StudentResponseDto, trigger: HTMLButtonElement) => void
  onChangeStatus: (student: StudentResponseDto, trigger: HTMLButtonElement) => void
}

export function StudentsTable({ students, onEdit, onChangeStatus }: StudentsTableProps) {
  return (
    <Table aria-label="Students" className="min-w-[36rem]">
      <TableHeader className="bg-muted/55">
        <TableRow>
          <TableHead scope="col" className="pl-5">ID</TableHead>
          <TableHead scope="col">Full name</TableHead>
          <TableHead scope="col">Email</TableHead>
          <TableHead scope="col">Status</TableHead>
          <TableHead scope="col">Date joined</TableHead>
          <TableHead scope="col" className="pr-5">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.map((student) => {
          const status = getStudentStatus(student)
          const fullName = `${student.firstName} ${student.lastName}`
          const statusAction = status === 'Active' ? 'Deactivate' : 'Activate'

          return (
            <TableRow key={student.id}>
              <TableCell className="py-3.5 pl-5 text-muted-foreground tabular-nums">{student.id}</TableCell>
              <TableCell className="font-medium">{fullName}</TableCell>
              <TableCell className="text-muted-foreground">{student.email}</TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className={status === 'Active' ? 'bg-primary/10 text-primary' : undefined}
                >
                  {status}
                </Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                <time dateTime={student.createdAt}>{joinedDate.format(new Date(student.createdAt))}</time>
              </TableCell>
              <TableCell className="pr-5">
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    title={`Edit ${fullName}`}
                    aria-label={`Edit ${fullName}`}
                    aria-haspopup="dialog"
                    onClick={(event) => onEdit(student, event.currentTarget)}
                  >
                    <Pencil aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className={status === 'Active' ? 'text-destructive' : 'text-primary'}
                    title={`${statusAction} ${fullName}`}
                    aria-label={`${statusAction} ${fullName}`}
                    aria-haspopup="dialog"
                    onClick={(event) => onChangeStatus(student, event.currentTarget)}
                  >
                    {status === 'Active' ? <UserMinus aria-hidden="true" /> : <UserCheck aria-hidden="true" />}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
