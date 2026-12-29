import { useQuery } from '@tanstack/react-query'
import { getStudents } from '../api/get-students'
import type { StudentFilter } from '../types/student-filter'

export const studentsQueryKey = ['students'] as const

export function useStudents(filter: StudentFilter) {
  return useQuery({
    queryKey: [...studentsQueryKey, filter],
    queryFn: ({ signal }) => getStudents(filter, signal),
  })
}
