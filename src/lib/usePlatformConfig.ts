import { useEffect, useState } from 'react'
import { firebaseConfigured } from './firebase'

export function usePlatformConfig() {
  const [disabled, setDisabled] = useState<string[]>([])
  const [loaded, setLoaded] = useState(!firebaseConfigured)
  useEffect(() => {
    if (!firebaseConfigured) return
    let alive = true
    import('./db').then(({ getPlatformConfig }) =>
      getPlatformConfig().then((c) => {
        if (!alive) return
        setDisabled(c.disabledTemplates)
        setLoaded(true)
      }),
    )
    return () => {
      alive = false
    }
  }, [])
  return { disabled, loaded }
}
