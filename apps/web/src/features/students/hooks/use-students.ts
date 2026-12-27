import { useQuery } from '@tanstack/react-query'
import { getStudents } from '../api/get-students'
import type { StudentFilter } from '../types/student-filter'

export function useStudents(filter: StudentFilter) {
  return useQuery({
    queryKey: ['students', filter],
    queryFn: ({ signal }) => getStudents(filter, signal),
  })
}
