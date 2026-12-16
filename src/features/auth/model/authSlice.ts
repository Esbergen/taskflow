import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { ThunkAction, UnknownAction } from '@reduxjs/toolkit'
import { getErrorMessage } from '@/shared/api'
import type { TokenStorage } from '@/shared/api'
import type { RequestStatus } from '@/shared/model'
import type { AuthApi } from '../api/authApi'
import type { Credentials, ProfileUpdate, User } from './types'

export interface AuthState {
  user: User | null
  /** 'succeeded' once we know whether a session exists (after login or page reload). */
  sessionStatus: RequestStatus
  loginStatus: RequestStatus
  loginError: string | null
  profileStatus: RequestStatus
  profileError: string | null
}

/** Services this feature needs. They are injected by the app through the thunk extra argument (DI). */
export interface AuthServices {
  authApi: AuthApi
  tokenStorage: TokenStorage
}

export interface AuthRootState {
  auth: AuthState
}

interface AuthThunkConfig {
  state: AuthRootState
  extra: AuthServices
  rejectValue: string
}

const initialState: AuthState = {
  user: null,
  sessionStatus: 'idle',
  loginStatus: 'idle',
  loginError: null,
  profileStatus: 'idle',
  profileError: null,
}

export const login = createAsyncThunk<User, Credentials, AuthThunkConfig>(
  'auth/login',
  async (credentials, { extra, rejectWithValue }) => {
    try {
      const { token, user } = await extra.authApi.login(credentials)
      extra.tokenStorage.set(token)
      return user
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

/** Re-creates the session from a stored token after a page reload. Resolves to null if there is none. */
export const restoreSession = createAsyncThunk<User | null, void, AuthThunkConfig>(
  'auth/restoreSession',
  async (_, { extra }) => {
    if (!extra.tokenStorage.get()) return null
    try {
      return await extra.authApi.me()
    } catch {
      extra.tokenStorage.clear()
      return null
    }
  },
  // Runs only once: a second dispatch (e.g. React StrictMode) is skipped.
  { condition: (_, { getState }) => getState().auth.sessionStatus === 'idle' },
)

export const updateProfile = createAsyncThunk<User, ProfileUpdate, AuthThunkConfig>(
  'auth/updateProfile',
  async (update, { extra, rejectWithValue }) => {
    try {
      return await extra.authApi.updateProfile(update)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loggedOut: () => ({ ...initialState, sessionStatus: 'succeeded' as const }),
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loginStatus = 'loading'
        state.loginError = null
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loginStatus = 'succeeded'
        state.sessionStatus = 'succeeded'
        state.user = action.payload
      })
      .addCase(login.rejected, (state, action) => {
        state.loginStatus = 'failed'
        state.loginError = action.payload ?? action.error.message ?? 'Login failed'
      })
      .addCase(restoreSession.pending, (state) => {
        state.sessionStatus = 'loading'
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.sessionStatus = 'succeeded'
        state.user = action.payload
      })
      .addCase(restoreSession.rejected, (state) => {
        state.sessionStatus = 'succeeded'
        state.user = null
      })
      .addCase(updateProfile.pending, (state) => {
        state.profileStatus = 'loading'
        state.profileError = null
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profileStatus = 'succeeded'
        state.user = action.payload
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.profileStatus = 'failed'
        state.profileError = action.payload ?? 'Could not save the profile'
      })
  },
})

export const { loggedOut } = authSlice.actions
export const authReducer = authSlice.reducer

/** Plain thunk: clears the stored token, then announces the logout to the whole app. */
export const logout =
  (): ThunkAction<void, AuthRootState, AuthServices, UnknownAction> =>
  (dispatch, _getState, extra) => {
    extra.tokenStorage.clear()
    dispatch(loggedOut())
  }

export const selectAuth = (state: AuthRootState) => state.auth
