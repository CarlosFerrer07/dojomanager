import { useQuery } from '@tanstack/react-query'
import { getClasses } from '../api/get-classes'
import type { ClassFilter } from '../types/class-filter'

export const classesQueryKey = ['classes'] as const

export function useClasses(filter: ClassFilter) {
  return useQuery({
    queryKey: [...classesQueryKey, filter],
    queryFn: ({ signal }) => getClasses(filter, signal),
  })
}
