import { Badge } from '@/components/ui/badge'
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

export function StudentsTable({ students }: { students: StudentResponseDto[] }) {
  return (
    <Table aria-label="Students" className="min-w-[36rem]">
      <TableHeader className="bg-muted/55">
        <TableRow>
          <TableHead scope="col" className="pl-5">ID</TableHead>
          <TableHead scope="col">Full name</TableHead>
          <TableHead scope="col">Email</TableHead>
          <TableHead scope="col">Status</TableHead>
          <TableHead scope="col" className="pr-5">Date joined</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {students.map((student) => {
          const status = getStudentStatus(student)

          return (
            <TableRow key={student.id}>
              <TableCell className="py-3.5 pl-5 text-muted-foreground tabular-nums">{student.id}</TableCell>
              <TableCell className="font-medium">{student.firstName} {student.lastName}</TableCell>
              <TableCell className="text-muted-foreground">{student.email}</TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className={status === 'Active' ? 'bg-primary/10 text-primary' : undefined}
                >
                  {status}
                </Badge>
              </TableCell>
              <TableCell className="pr-5 text-muted-foreground">
                <time dateTime={student.createdAt}>{joinedDate.format(new Date(student.createdAt))}</time>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
