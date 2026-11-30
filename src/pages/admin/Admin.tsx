import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Shell } from '../../components/Shell'
import { Alert, Spinner } from '../../components/ui'
import { errMsg } from '../../lib/errors'
import { deleteCard, listAllCards, setHidden, syncCardCounts } from '../../lib/db'
import { formatEvent } from '../../lib/time'
import type { Card } from '../../lib/types'
import { getTemplate } from '../../templates'
import { usePlatformConfig } from '../../lib/usePlatformConfig'
import { CategoriesAdmin, TemplatesAdmin } from './CatalogAdmin'
import { applySeo } from '../../lib/seo'
import { PlansAdmin } from './PlansAdmin'

export default function Admin() {
  const [tab, setTab] = useState<'cards' | 'templates' | 'categories' | 'plans'>('cards')
  const [cards, setCards] = useState<Card[] | null>(null)
  usePlatformConfig()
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

  const notify = {
    ok: (m: string) => {
      setErr('')
      setOk(m)
    },
    err: (m: string) => {
      setOk('')
      setErr(m)
    },
  }

  return (
    <Shell>
      <div className="mx-auto max-w-5xl px-4 py-6">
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
              ['categories', 'Danh mục'],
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
              <div className="flex gap-2">
                <input className="field flex-1" placeholder="Tìm theo tên thiệp, link, email khách, mẫu…" value={q} onChange={(e) => setQ(e.target.value)} />
                <button
                  type="button"
                  className="btn-ghost shrink-0 text-xs"
                  title="Đặt lại bộ đếm số thiệp của từng khách theo số thiệp thực tế (dùng cho giới hạn gói Thường)"
                  onClick={() => act(() => syncCardCounts(cards || []), 'Đã đồng bộ bộ đếm thiệp theo số thiệp thực tế.')}
                >
                  Đồng bộ bộ đếm
                </button>
              </div>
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
        {tab === 'templates' && <TemplatesAdmin usage={byTemplate} notify={notify} />}
        {tab === 'categories' && <CategoriesAdmin notify={notify} />}
      </div>
    </Shell>
  )
}
