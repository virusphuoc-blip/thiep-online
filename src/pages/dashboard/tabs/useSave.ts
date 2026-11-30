import { useState } from 'react'
import { errMsg } from '../../../lib/errors'

export function useSave() {
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const run = async (fn: () => Promise<unknown>, ok = 'Đã lưu.') => {
    setBusy(true)
    setMsg(null)
    try {
      await fn()
      setMsg({ kind: 'success', text: ok })
      return true
    } catch (e) {
      setMsg({ kind: 'error', text: errMsg(e) })
      return false
    } finally {
      setBusy(false)
    }
  }
  return { busy, msg, setMsg, run }
}
