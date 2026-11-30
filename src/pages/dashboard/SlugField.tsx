import { useEffect, useState } from 'react'
import { isSlugAvailable } from '../../lib/db'
import { cardUrlLabel } from '../../lib/env'
import { slugify, slugVariants, validateSlug } from '../../lib/slug'

export type SlugState = 'idle' | 'checking' | 'ok' | 'taken' | 'invalid'

/** Ô nhập tên link thiệp: kiểm tra định dạng + trùng (có độ trễ), gợi ý tên khác khi trùng. */
export function SlugField({
  value,
  onChange,
  onState,
  current,
  eventAt,
}: {
  value: string
  onChange: (v: string) => void
  onState: (s: SlugState) => void
  current?: string
  eventAt: string
}) {
  const [checked, setChecked] = useState<{ value: string; ok: boolean; suggest: string[] } | null>(null)
  const err = value ? validateSlug(value) : 'Vui lòng nhập tên link.'
  const state: SlugState = err ? 'invalid' : value === current ? 'ok' : checked?.value === value ? (checked.ok ? 'ok' : 'taken') : 'checking'
  const suggest = checked?.value === value ? checked.suggest : []

  useEffect(() => {
    onState(state)
  }, [state, onState])

  useEffect(() => {
    if (err || value === current) return
    let alive = true
    const timer = window.setTimeout(async () => {
      const ok = await isSlugAvailable(value)
      if (!alive) return
      const out: string[] = []
      if (!ok) {
        for (const v of slugVariants(value, eventAt)) {
          if (out.length >= 3) break
          if (await isSlugAvailable(v)) out.push(v)
        }
      }
      if (alive) setChecked({ value, ok, suggest: out })
    }, 400)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [value, err, current, eventAt])


  return (
    <label className="block">
      <span className="label">Tên link thiệp</span>
      <div className="flex items-center overflow-hidden rounded-lg border border-stone-300 bg-white focus-within:border-pink-600 focus-within:ring-2 focus-within:ring-pink-200">
        <span className="shrink-0 bg-stone-50 py-2 pl-3 pr-1 text-sm text-stone-500">/t/</span>
        <input
          className="min-w-0 flex-1 py-2 pr-3 text-[15px] outline-none"
          value={value}
          maxLength={40}
          onChange={(e) => onChange(slugify(e.target.value.replace(/\s/g, '-')) + (/[-\s]$/.test(e.target.value) ? '-' : ''))}
          aria-describedby="slug-status"
        />
      </div>
      <span id="slug-status" className="mt-1 block text-xs">
        {state === 'invalid' && <span className="text-rose-600">{err}</span>}
        {state === 'checking' && <span className="text-stone-500">Đang kiểm tra…</span>}
        {state === 'ok' && <span className="text-emerald-700">✓ Dùng được: {cardUrlLabel(value)}</span>}
        {state === 'taken' && <span className="text-rose-600">Tên link này đã có người dùng.</span>}
      </span>
      {suggest.length > 0 && (
        <span className="mt-1 flex flex-wrap items-center gap-1 text-xs">
          Gợi ý:
          {suggest.map((s) => (
            <button key={s} type="button" className="rounded-full border border-pink-300 bg-pink-50 px-2 py-0.5 text-pink-800" onClick={() => onChange(s)}>
              {s}
            </button>
          ))}
        </span>
      )}
    </label>
  )
}
