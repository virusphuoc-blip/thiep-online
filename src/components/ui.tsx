import type { ReactNode } from 'react'

export function Spinner({ full }: { full?: boolean }) {
  const s = <div className="h-8 w-8 animate-spin rounded-full border-4 border-pink-200 border-t-pink-700" role="status" aria-label="Đang tải" />
  if (!full) return s
  return <div className="flex min-h-[50vh] items-center justify-center">{s}</div>
}

export function Alert({ kind = 'info', children }: { kind?: 'info' | 'error' | 'success' | 'warn'; children: ReactNode }) {
  const cls = {
    info: 'border-sky-200 bg-sky-50 text-sky-900',
    error: 'border-rose-200 bg-rose-50 text-rose-800',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    warn: 'border-amber-200 bg-amber-50 text-amber-900',
  }[kind]
  return <div className={`rounded-lg border px-3 py-2 text-sm ${cls}`}>{children}</div>
}
