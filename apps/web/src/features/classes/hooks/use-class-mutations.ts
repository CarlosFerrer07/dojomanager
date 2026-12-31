import type { ClassId, UpdateClassDto } from '@dojomanager/contracts/classes'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { changeClassStatus, createClass, updateClass } from '../api/write-class'
import type { ClassStatusAction } from '../types/class-status-action'
import { classesQueryKey } from './use-classes'

export function useClassMutations() {
  const queryClient = useQueryClient()
  const invalidateClasses = () => queryClient.invalidateQueries({ queryKey: classesQueryKey })

  const create = useMutation({ mutationFn: createClass, onSuccess: invalidateClasses })
  const update = useMutation({
    mutationFn: ({ id, changes }: { id: ClassId; changes: UpdateClassDto }) => updateClass(id, changes),
    onSuccess: invalidateClasses,
  })
  const changeStatus = useMutation({
    mutationFn: ({ id, action }: { id: ClassId; action: ClassStatusAction }) => changeClassStatus(id, action),
    onSuccess: invalidateClasses,
  })

  return { create, update, changeStatus }
}
