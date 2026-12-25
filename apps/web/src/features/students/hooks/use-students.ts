import { useQuery } from '@tanstack/react-query'
import { getStudents } from '../api/get-students'

export function useStudents() {
  return useQuery({
    queryKey: ['students'],
    queryFn: ({ signal }) => getStudents(signal),
    retry: 1,
  })
}
