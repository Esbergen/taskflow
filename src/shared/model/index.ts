import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit'
import { useDispatch } from 'react-redux'

/** Lifecycle of every asynchronous request kept in the store. */
export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

/** Options shared by "fetch" thunks: `force` bypasses the cache check. */
export interface FetchOptions {
  force?: boolean
}

/**
 * Store-agnostic dispatch type. Every feature types its own thunks with the part of the
 * state and the services it needs; the concrete RootState is composed only in src/app.
 * This keeps shared/ and features/ free of imports from app/ (no circular dependencies).
 */
// oxlint-disable-next-line typescript/no-explicit-any
export type AppDispatch = ThunkDispatch<any, any, UnknownAction>

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
