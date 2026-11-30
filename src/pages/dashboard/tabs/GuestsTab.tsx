import { useEffect, useMemo, useState } from 'react'
import { Alert } from '../../../components/ui'
import { errMsg } from '../../../lib/errors'
import { deleteRsvp, getRsvp, setCheckin, subscribeRsvps } from '../../../lib/db'
import { parseCheckin } from '../../../lib/qr'
import type { Rsvp } from '../../../lib/types'
import type { TabProps } from '../Editor'
import { VipLock } from '../../../components/PlanBits'
import { Scanner } from './Scanner'

type Filter = 'all' | 'yes' | 'no' | 'in' | 'out'

export function GuestsTab({ card, features: f }: TabProps) {
  const [list, setList] = useState<Rsvp[]>([])
  const [err, setErr] = useState('')
  const [scan, setScan] = useState(false)
  const [result, setResult] = useState<{ kind: 'success' | 'error' | 'warn'; text: string } | null>(null)
  const [filter, setFilter] = useState<Filter>('all')

  useEffect(() => subscribeRsvps(card.id, setList, (e) => setErr(errMsg(e))), [card.id])

  const stats = useMemo(() => {
    const yes = list.filter((r) => r.attending)
    return {
      yes: yes.length,
      no: list.length - yes.length,
      people: yes.reduce((s, r) => s + 1 + (r.guests || 0), 0),
      inCount: yes.filter((r) => r.checkedInAt).length,
    }
  }, [list])

  const onScan = async (text: string) => {
    const p = parseCheckin(text)
    if (!p) return setResult({ kind: 'error', text: 'Mã QR không phải mã check-in của Thiệp Online.' })
    if (p.cardId !== card.id) return setResult({ kind: 'error', text: 'Mã check-in này thuộc thiệp khác.' })
    try {
      const r = await getRsvp(card.id, p.rsvpId)
      if (!r) return setResult({ kind: 'error', text: 'Không tìm thấy khách mời (có thể đã bị xóa).' })
      if (!r.attending) return setResult({ kind: 'warn', text: `${r.name} đã báo không tham dự.` })
      if (r.checkedInAt) return setResult({ kind: 'warn', text: `${r.name} đã check-in trước đó lúc ${r.checkedInAt.toDate().toLocaleTimeString('vi-VN')}.` })
      await setCheckin(card.id, r.id, true)
      setResult({ kind: 'success', text: `✅ Chào mừng ${r.name}${r.guests ? ` (+${r.guests} người)` : ''} – đã check-in!` })
    } catch (e) {
      setResult({ kind: 'error', text: errMsg(e) })
    }
  }

  const shown = list.filter((r) =>
    filter === 'yes' ? r.attending : filter === 'no' ? !r.attending : filter === 'in' ? r.attending && r.checkedInAt : filter === 'out' ? r.attending && !r.checkedInAt : true,
  )

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-4 gap-2 text-center">
        {[
          ['Tham dự', stats.yes],
          ['Tổng người', stats.people],
          ['Đã đến', stats.inCount],
          ['Không đến', stats.no],
        ].map(([k, v]) => (
          <div key={k} className="card !p-2">
            <div className="text-xl font-bold text-pink-800">{v}</div>
            <div className="text-[11px] text-stone-500">{k}</div>
          </div>
        ))}
      </div>

      <section className="card space-y-3">
        {!f.checkin && <VipLock />}
        <fieldset disabled={!f.checkin} className="contents">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Check-in bằng QR</h2>
            <p className="hint">Mỗi khách xác nhận tham dự nhận 1 mã QR riêng trên thiệp.</p>
          </div>
          {!scan && (
            <button type="button" className="btn-primary shrink-0" onClick={() => (setResult(null), setScan(true))}>
              📷 Quét mã
            </button>
          )}
        </div>
        {scan && <Scanner onScan={onScan} onClose={() => setScan(false)} />}
        {result && <Alert kind={result.kind}>{result.text}</Alert>}
      </fieldset>
      </section>

      <section className="card">
        <h2 className="font-semibold">Danh sách RSVP ({list.length})</h2>
        <div className="mt-2 flex gap-1 overflow-x-auto pb-1 text-xs">
          {(
            [
              ['all', 'Tất cả'],
              ['yes', 'Tham dự'],
              ['in', 'Đã đến'],
              ['out', 'Chưa đến'],
              ['no', 'Không tham dự'],
            ] as [Filter, string][]
          ).map(([k, v]) => (
            <button key={k} type="button" onClick={() => setFilter(k)} className={`shrink-0 rounded-full border px-2.5 py-1 font-semibold ${filter === k ? 'border-pink-700 bg-pink-700 text-white' : 'border-stone-300'}`}>
              {v}
            </button>
          ))}
        </div>
        {err && <Alert kind="error">{err}</Alert>}
        {shown.length === 0 ? (
          <p className="py-6 text-center text-sm text-stone-500">Chưa có khách nào.</p>
        ) : (
          <ul className="mt-2 divide-y divide-stone-100">
            {shown.map((r) => (
              <li key={r.id} className="flex items-start gap-2 py-2.5" data-rsvp={r.id}>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {r.name} {r.guests > 0 && <span className="text-xs text-stone-500">+{r.guests} người</span>}
                  </p>
                  <p className="text-xs">
                    {r.attending ? (
                      r.checkedInAt ? (
                        <span className="font-semibold text-emerald-700">✅ Đã đến {r.checkedInAt.toDate().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
                      ) : (
                        <span className="text-amber-700">⏳ Chưa đến</span>
                      )
                    ) : (
                      <span className="text-stone-500">✗ Không tham dự</span>
                    )}
                    {r.createdAt && <span className="text-stone-400"> · gửi {r.createdAt.toDate().toLocaleDateString('vi-VN')}</span>}
                  </p>
                  {r.wish && <p className="mt-0.5 text-sm italic text-stone-600">“{r.wish}”</p>}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  {r.attending && (
                    <button type="button" className="text-xs font-semibold text-pink-700" onClick={() => setCheckin(card.id, r.id, !r.checkedInAt).catch((e) => setErr(errMsg(e)))}>
                      {r.checkedInAt ? 'Hủy check-in' : 'Check-in'}
                    </button>
                  )}
                  <button type="button" className="text-xs text-rose-600" onClick={() => confirm(`Xóa RSVP của ${r.name}?`) && deleteRsvp(card.id, r.id)}>
                    Xóa
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
