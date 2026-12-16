import { useCallback, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useAppDispatch } from '@/shared/model'
import { fetchProjects, selectProjectsState } from '../model/projectsSlice'

/** Loads projects on mount (cached) and cancels the request if the component unmounts. */
export function useProjects() {
  const dispatch = useAppDispatch()
  const { items, status, error } = useSelector(selectProjectsState)

  useEffect(() => {
    const request = dispatch(fetchProjects())
    return () => request.abort()
  }, [dispatch])

  const reload = useCallback(() => dispatch(fetchProjects({ force: true })), [dispatch])

  return { projects: items, status, error, reload }
}
