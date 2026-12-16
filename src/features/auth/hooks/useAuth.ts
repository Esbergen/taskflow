import { useCallback } from 'react'
import { useSelector } from 'react-redux'
import { useAppDispatch } from '@/shared/model'
import { login, logout, restoreSession, selectAuth, updateProfile } from '../model/authSlice'
import type { Credentials, ProfileUpdate } from '../model/types'

/** Facade hook: components use this instead of talking to Redux directly. */
export function useAuth() {
  const dispatch = useAppDispatch()
  const auth = useSelector(selectAuth)

  return {
    user: auth.user,
    isAuthenticated: auth.user !== null,
    sessionStatus: auth.sessionStatus,
    loginStatus: auth.loginStatus,
    loginError: auth.loginError,
    profileStatus: auth.profileStatus,
    profileError: auth.profileError,
    login: useCallback((credentials: Credentials) => dispatch(login(credentials)), [dispatch]),
    logout: useCallback(() => dispatch(logout()), [dispatch]),
    restoreSession: useCallback(() => dispatch(restoreSession()), [dispatch]),
    updateProfile: useCallback(
      (update: ProfileUpdate) => dispatch(updateProfile(update)),
      [dispatch],
    ),
  }
}
