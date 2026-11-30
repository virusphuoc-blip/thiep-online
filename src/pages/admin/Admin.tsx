import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Shell } from '../../components/Shell'
import { Alert, Spinner } from '../../components/ui'
import { errMsg } from '../../lib/errors'
import { TemplateThumb } from '../../components/TemplateThumb'
import { deleteCard, getPlatformConfig, listAllCards, savePlatformConfig, setHidden } from '../../lib/db'
import { formatEvent } from '../../lib/time'
import type { Card } from '../../lib/types'
import { CATEGORIES, TEMPLATES, getTemplate } from '../../templates'
import { applySeo } from '../../lib/seo'
import { PlansAdmin } from './PlansAdmin'

export default function Admin() {
  const [tab, setTab] = useState<'cards' | 'templates' | 'plans'>('cards')
  const [cards, setCards] = useState<Card[] | null>(null)
  const [disabled, setDisabled] = useState<string[]>([])
  const [q, setQ] = useState('')
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')

  const load = () =>
    listAllCards()
      .then(setCards)
      .catch((e) => {
        setErr(errMsg(e))
        setCards([])
      })

  useEffect(() => {
    applySeo({ title: 'Quản trị nền tảng – Thiệp Online', description: 'Quản trị nền tảng Thiệp Online.' })
    load()
    getPlatformConfig().then((c) => setDisabled(c.disabledTemplates))
  }, [])

  const stats = useMemo(() => {
    const c = cards || []
    return {
      cards: c.length,
      views: c.reduce((s, x) => s + (x.views || 0), 0),
      rsvps: c.reduce((s, x) => s + (x.rsvpCount || 0), 0),
      owners: new Set(c.map((x) => x.ownerUid)).size,
      hidden: c.filter((x) => x.hidden).length,
    }
  }, [cards])

  const byTemplate = useMemo(() => {
    const m: Record<string, number> = {}
    for (const c of cards || []) m[c.template] = (m[c.template] || 0) + 1
    return m
  }, [cards])

  const shown = (cards || []).filter((c) => {
    const s = q.trim().toLowerCase()
    return !s || [c.title, c.slug, c.ownerEmail, getTemplate(c.template).name].some((v) => v.toLowerCase().includes(s))
  })

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    setErr('')
    setOk('')
    try {
      await fn()
      setOk(msg)
      await load()
    } catch (e) {
      setErr(errMsg(e))
    }
  }

  const toggleTemplate = (id: string) => {
    const next = disabled.includes(id) ? disabled.filter((x) => x !== id) : [...disabled, id]
    if (next.length >= TEMPLATES.length) return setErr('Cần bật ít nhất 1 mẫu.')
    setDisabled(next)
    savePlatformConfig({ disabledTemplates: next })
      .then(() => setOk('Đã lưu cấu hình mẫu.'))
      .catch((e) => setErr(errMsg(e)))
  }

  return (
    <Shell>
      <div className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="text-2xl font-bold">Quản trị nền tảng</h1>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center sm:grid-cols-5">
          {[
            ['Thiệp', stats.cards],
            ['Lượt xem', stats.views],
            ['RSVP', stats.rsvps],
            ['Khách hàng', stats.owners],
            ['Đang ẩn', stats.hidden],
          ].map(([k, v]) => (
            <div key={k} className="card !p-2">
              <div className="text-xl font-bold text-pink-800">{Number(v).toLocaleString('vi-VN')}</div>
              <div className="text-[11px] text-stone-500">{k}</div>
            </div>
          ))}
        </div>
        <nav className="mt-4 flex gap-1 border-b border-stone-200">
          {(
            [
              ['cards', 'Tất cả thiệp'],
              ['templates', 'Quản lý mẫu'],
              ['plans', 'Quản lý gói'],
            ] as const
          ).map(([k, v]) => (
            <button key={k} type="button" onClick={() => setTab(k)} className={`border-b-2 px-3 py-2 text-sm font-semibold ${tab === k ? 'border-pink-700 text-pink-800' : 'border-transparent text-stone-500'}`}>
              {v}
            </button>
          ))}
        </nav>
        <div className="mt-3 space-y-2">
          {err && <Alert kind="error">{err}</Alert>}
          {ok && <Alert kind="success">{ok}</Alert>}
        </div>

        {tab === 'cards' &&
          (cards === null ? (
            <Spinner full />
          ) : (
            <div className="mt-3">
              <input className="field" placeholder="Tìm theo tên thiệp, link, email khách, mẫu…" value={q} onChange={(e) => setQ(e.target.value)} />
              <ul className="mt-3 space-y-2">
                {shown.map((c) => (
                  <li key={c.id} className="card !p-3" data-card={c.slug}>
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">
                          {c.title} {c.hidden && <span className="rounded bg-stone-200 px-1.5 text-[10px]">Đã ẩn</span>}
                        </p>
                        <p className="truncate text-xs text-stone-500">
                          /t/{c.slug} · {getTemplate(c.template).name}
                        </p>
                        <p className="truncate text-xs text-stone-500">
                          {c.ownerEmail || c.ownerUid} · {formatEvent(c.eventAt)}
                        </p>
                        <p className="text-xs text-stone-700">
                          👁 {c.views} · ✅ {c.rsvpCount} RSVP
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <a href={`/t/${c.slug}`} target="_blank" rel="noreferrer" className="btn-ghost !px-2.5 !py-1 text-xs">
                        Xem
                      </a>
                      <Link to={`/quan-ly/thiep/${c.id}?tab=thong-tin`} className="btn-ghost !px-2.5 !py-1 text-xs">
                        Sửa
                      </Link>
                      <button type="button" className="btn-ghost !px-2.5 !py-1 text-xs" onClick={() => act(() => setHidden(c.id, !c.hidden), c.hidden ? 'Đã hiện thiệp.' : 'Đã ẩn thiệp.')}>
                        {c.hidden ? 'Hiện' : 'Ẩn'}
                      </button>
                      <button
                        type="button"
                        className="btn-ghost !px-2.5 !py-1 text-xs text-rose-600"
                        onClick={() => confirm(`Xóa vĩnh viễn thiệp “${c.title}” (/t/${c.slug})?`) && act(() => deleteCard(c), 'Đã xóa thiệp.')}
                      >
                        Xóa
                      </button>
                    </div>
                  </li>
                ))}
                {shown.length === 0 && <p className="py-6 text-center text-sm text-stone-500">Không có thiệp nào.</p>}
              </ul>
            </div>
          ))}

        {tab === 'plans' && <PlansAdmin />}
        {tab === 'templates' && (
          <div className="mt-3 space-y-4">
            <p className="text-sm text-stone-600">Tắt mẫu để ẩn khỏi danh sách chọn khi khách tạo thiệp mới. Thiệp đang dùng mẫu đó vẫn hiển thị bình thường.</p>
            {CATEGORIES.map((cat) => (
              <section key={cat.id}>
                <h2 className="text-sm font-bold uppercase tracking-wide text-stone-500">{cat.name}</h2>
                <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {TEMPLATES.filter((t) => t.category === cat.id).map((t) => {
                    const on = !disabled.includes(t.id)
                    return (
                      <div key={t.id} className={on ? '' : 'opacity-50'}>
                        <Link to={`/mau/${t.id}`}>
                          <TemplateThumb t={t} />
                        </Link>
                        <p className="mt-1 text-xs font-semibold leading-tight">{t.name}</p>
                        <p className="text-[11px] text-stone-500">{byTemplate[t.id] || 0} thiệp</p>
                        <label className="mt-1 flex items-center gap-1 text-xs">
                          <input type="checkbox" checked={on} onChange={() => toggleTemplate(t.id)} className="accent-pink-700" />
                          {on ? 'Đang bật' : 'Đã tắt'}
                        </label>
                      </div>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </Shell>
  )
}
