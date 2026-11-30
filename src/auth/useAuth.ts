import { createContext, useContext } from 'react'
import type { User } from 'firebase/auth'

export interface AuthState {
  user: User | null
  loading: boolean
  isPlatformAdmin: boolean
}

export const AuthCtx = createContext<AuthState>({ user: null, loading: true, isPlatformAdmin: false })

export function useAuth() {
  return useContext(AuthCtx)
}
