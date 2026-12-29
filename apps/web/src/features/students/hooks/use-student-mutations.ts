import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { StudentId, UpdateStudentDto } from '@dojomanager/contracts/students'
import { changeStudentStatus, createStudent, updateStudent } from '../api/write-student'
import { studentsQueryKey } from './use-students'

export function useStudentMutations() {
  const queryClient = useQueryClient()
  const invalidateStudents = () => queryClient.invalidateQueries({ queryKey: studentsQueryKey })

  const create = useMutation({ mutationFn: createStudent, onSuccess: invalidateStudents })
  const update = useMutation({
    mutationFn: ({ id, changes }: { id: StudentId; changes: UpdateStudentDto }) =>
      updateStudent(id, changes),
    onSuccess: invalidateStudents,
  })
  const changeStatus = useMutation({
    mutationFn: ({ id, action }: { id: StudentId; action: 'activate' | 'deactivate' }) =>
      changeStudentStatus(id, action),
    onSuccess: invalidateStudents,
  })

  return { create, update, changeStatus }
}
