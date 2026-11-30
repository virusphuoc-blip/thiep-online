import { useEffect, useState, type ReactNode } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { firebaseConfigured, getFirebaseAuth } from '../lib/firebase'
import { PLATFORM_ADMIN_EMAIL } from '../lib/env'
import { AuthCtx as Ctx, type AuthState } from './useAuth'


export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, loading: firebaseConfigured, isPlatformAdmin: false })
  useEffect(() => {
    if (!firebaseConfigured) return
    return onAuthStateChanged(getFirebaseAuth(), (user) => {
      const isPlatformAdmin =
        !!user && user.email === PLATFORM_ADMIN_EMAIL && user.emailVerified && user.providerData.some((p) => p.providerId === 'google.com')
      setState({ user, loading: false, isPlatformAdmin })
      if (user) import('../lib/db').then((db) => db.ensureUser(user)).catch(() => {})
    })
  }, [])
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>
}
