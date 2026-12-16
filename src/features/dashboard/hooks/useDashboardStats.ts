import { useCallback, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useAppDispatch } from '@/shared/model'
import { fetchDashboardStats, selectDashboard } from '../model/dashboardSlice'

export function useDashboardStats() {
  const dispatch = useAppDispatch()
  const { stats, status, error } = useSelector(selectDashboard)

  useEffect(() => {
    const request = dispatch(fetchDashboardStats())
    return () => request.abort()
  }, [dispatch])

  const reload = useCallback(() => dispatch(fetchDashboardStats({ force: true })), [dispatch])

  return { stats, status, error, reload }
}
