import { useEffect, useState } from 'react'
import { Alert, Spinner } from '../../components/ui'
import { errMsg } from '../../lib/errors'
import { findUserByEmail, getPlans, grantVip, listVips, revokeVip, savePlans, type VipRow } from '../../lib/db'
import { FEATURES, addMonths, type PlansConfig } from '../../lib/plans'
import { loadPlans } from '../../lib/usePlans'

const DURATIONS = [1, 3, 6, 12]

function fmt(ms: number | null) {
  return ms ? new Date(ms).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—'
}

export function PlansAdmin() {
  const [plans, setPlans] = useState<PlansConfig | null>(null)
  const [vips, setVips] = useState<VipRow[] | null>(null)
  const [email, setEmail] = useState('')
  const [months, setMonths] = useState<number | 'custom'>(1)
  const [until, setUntil] = useState('')
  const [maxDraft, setMaxDraft] = useState('10')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [now] = useState(() => Date.now())

  const loadVips = () => listVips().then(setVips).catch((e) => setMsg({ kind: 'error', text: errMsg(e) }))
  useEffect(() => {
    getPlans().then((p) => {
      setPlans(p)
      setMaxDraft(String(p.freeMaxCards))
    })
    listVips()
      .then(setVips)
      .catch((e) => setMsg({ kind: 'error', text: errMsg(e) }))
  }, [])

  const run = async (fn: () => Promise<unknown>, ok: string) => {
    setBusy(true)
    setMsg(null)
    try {
      await fn()
      setMsg({ kind: 'success', text: ok })
    } catch (e) {
      setMsg({ kind: 'error', text: errMsg(e) })
    } finally {
      setBusy(false)
    }
  }

  const save = (next: PlansConfig, ok: string) => {
    setPlans(next)
    return run(async () => {
      await savePlans(next)
      await loadPlans(true)
    }, ok)
  }

  const grant = () =>
    run(async () => {
      const u = await findUserByEmail(email)
      if (!u) throw new Error('Không tìm thấy tài khoản với email này (khách cần đăng nhập ít nhất 1 lần).')
      const current = vips?.find((v) => v.uid === u.uid)?.expiresAt || 0
      const base = Math.max(Date.now(), current)
      const exp = months === 'custom' ? new Date(`${until}T23:59:59+07:00`).getTime() : addMonths(base, months)
      if (!exp || Number.isNaN(exp)) throw new Error('Chọn ngày hết hạn.')
      await grantVip(u.uid, u.email, exp)
      setEmail('')
      await loadVips()
    }, 'Đã cấp VIP.')

  if (!plans) return <Spinner full />
  return (
    <div className="mt-3 space-y-4" data-testid="plans-admin">
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <section className="card space-y-3">
        <h2 className="font-semibold">Gói Thường (miễn phí)</h2>
        <div className="flex items-end gap-2">
          <label className="block flex-1">
            <span className="label">Số thiệp tối đa</span>
            <input className="field" type="number" min={1} max={1000} value={maxDraft} onChange={(e) => setMaxDraft(e.target.value)} aria-label="Số thiệp tối đa gói Thường" />
          </label>
          <button
            type="button"
            className="btn-primary"
            disabled={busy}
            onClick={() => {
              const n = Math.floor(Number(maxDraft))
              if (!(n >= 1 && n <= 1000)) return setMsg({ kind: 'error', text: 'Giới hạn từ 1 đến 1000 thiệp.' })
              save({ ...plans, freeMaxCards: n }, `Đã đặt giới hạn gói Thường: ${n} thiệp.`)
            }}
          >
            Lưu
          </button>
        </div>
        <p className="hint">Bật/tắt từng chức năng cho gói Thường. Gói VIP luôn dùng được tất cả.</p>
        <ul className="divide-y divide-stone-100">
          {FEATURES.map((f) => (
            <li key={f.key} className="flex items-center justify-between gap-3 py-2">
              <span className="text-sm">
                {f.label}
                {!f.free && <span className="ml-1 text-[11px] font-semibold text-amber-700">(mặc định chỉ VIP)</span>}
              </span>
              <input
                type="checkbox"
                className="h-5 w-5 shrink-0 accent-pink-700"
                aria-label={`Gói Thường: ${f.label}`}
                checked={plans.freeFeatures[f.key]}
                disabled={busy}
                onChange={(e) => save({ ...plans, freeFeatures: { ...plans.freeFeatures, [f.key]: e.target.checked } }, `Đã ${e.target.checked ? 'bật' : 'tắt'} “${f.label}” cho gói Thường.`)}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Cấp VIP</h2>
        <input className="field" type="email" placeholder="Email tài khoản khách" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email cấp VIP" />
        <div className="flex flex-wrap gap-2">
          {DURATIONS.map((m) => (
            <button key={m} type="button" onClick={() => setMonths(m)} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${months === m ? 'border-pink-700 bg-pink-50 text-pink-800' : 'border-stone-300'}`}>
              {m} tháng
            </button>
          ))}
          <button type="button" onClick={() => setMonths('custom')} className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${months === 'custom' ? 'border-pink-700 bg-pink-50 text-pink-800' : 'border-stone-300'}`}>
            Ngày tùy chọn
          </button>
        </div>
        {months === 'custom' && (
          <label className="block">
            <span className="label">Hết hạn vào ngày</span>
            <input className="field" type="date" value={until} onChange={(e) => setUntil(e.target.value)} aria-label="Ngày hết hạn VIP" />
          </label>
        )}
        <p className="hint">Gia hạn cộng tiếp từ hạn hiện tại nếu còn. Chưa thu phí – cấp thủ công.</p>
        <button type="button" className="btn-primary w-full" disabled={busy || !email.trim()} onClick={grant}>
          Cấp VIP
        </button>
      </section>

      <section className="card">
        <h2 className="font-semibold">Danh sách VIP</h2>
        {vips === null ? (
          <Spinner />
        ) : vips.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500">Chưa có tài khoản VIP.</p>
        ) : (
          <ul className="mt-2 divide-y divide-stone-100" data-testid="vip-list">
            {vips.map((v) => {
              const active = (v.expiresAt || 0) > now
              return (
                <li key={v.uid} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{v.email || v.uid}</p>
                    <p className={`text-xs ${active ? 'text-emerald-700' : 'text-rose-600'}`}>
                      {active ? 'Còn hạn' : 'Đã hết hạn (tính như Thường)'} · đến {fmt(v.expiresAt)} · {v.cardCount} thiệp
                    </p>
                  </div>
                  <button type="button" className="shrink-0 text-xs font-semibold text-rose-600" disabled={busy} onClick={() => run(() => revokeVip(v.uid).then(loadVips), 'Đã thu hồi VIP.')}>
                    Thu hồi
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
