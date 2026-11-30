import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Shell } from '../../components/Shell'
import { Alert, Spinner } from '../../components/ui'
import { errMsg } from '../../lib/errors'
import { useAuth } from '../../auth/useAuth'
import { listMyCards } from '../../lib/db'
import { cardUrlLabel } from '../../lib/env'
import { formatEvent } from '../../lib/time'
import type { Card } from '../../lib/types'
import { getTemplate } from '../../templates'
import { TemplateThumb } from '../../components/TemplateThumb'
import { applySeo } from '../../lib/seo'
import { useOwnerPlan } from '../../lib/usePlans'
import { PlanBadge } from '../../components/PlanBits'

export default function MyCards() {
  const { user } = useAuth()
  const [cards, setCards] = useState<Card[] | null>(null)
  const [err, setErr] = useState('')
  const owner = useOwnerPlan(user?.uid)
  useEffect(() => {
    applySeo({ title: 'Thiệp của tôi – Thiệp Online', description: 'Quản lý thiệp online của bạn.' })
    if (!user) return
    listMyCards(user.uid)
      .then(setCards)
      .catch((e) => {
        setErr(errMsg(e))
        setCards([])
      })
  }, [user])
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-4 py-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold">Thiệp của tôi</h1>
            <p className="text-sm text-stone-500">{user?.email}</p>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-stone-500">
              <PlanBadge plan={owner.plan} expiresAt={owner.vipExpiresAt} />
              {cards && <span data-testid="card-count">{owner.plan === 'vip' ? `${cards.length} thiệp · không giới hạn` : `${cards.length}/${owner.plans.freeMaxCards} thiệp`}</span>}
            </p>
          </div>
          <Link to="/quan-ly/tao" className="btn-primary">
            + Tạo thiệp
          </Link>
        </div>
        {err && (
          <div className="mt-3">
            <Alert kind="error">{err}</Alert>
          </div>
        )}
        {cards === null ? (
          <Spinner full />
        ) : cards.length === 0 ? (
          <div className="card mt-6 text-center">
            <div className="text-4xl">💌</div>
            <p className="mt-2 font-semibold">Bạn chưa có thiệp nào</p>
            <p className="text-sm text-stone-500">Chọn 1 trong 100 mẫu và tạo thiệp chỉ trong vài phút.</p>
            <Link to="/quan-ly/tao" className="btn-primary mt-4">
              Tạo thiệp đầu tiên
            </Link>
          </div>
        ) : (
          <ul className="mt-4 space-y-3">
            {cards.map((c) => (
              <li key={c.id} className="card flex gap-3">
                <div className="w-16 shrink-0">
                  <TemplateThumb t={getTemplate(c.template)} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate font-semibold">{c.title}</h2>
                    {c.hidden && <span className="rounded bg-stone-200 px-1.5 text-[10px] font-semibold">Đã ẩn</span>}
                  </div>
                  <p className="text-xs text-stone-500">
                    {getTemplate(c.template).name} · {formatEvent(c.eventAt)}
                  </p>
                  <p className="truncate text-xs text-pink-700">{cardUrlLabel(c.slug)}</p>
                  <p className="mt-1 text-xs text-stone-600">
                    👁 {c.views} lượt xem · ✅ {c.rsvpCount} RSVP
                  </p>
                  <div className="mt-2 flex gap-2">
                    <Link to={`/quan-ly/thiep/${c.id}`} className="btn-primary !px-3 !py-1.5">
                      Quản lý
                    </Link>
                    <a href={`/t/${c.slug}`} target="_blank" rel="noreferrer" className="btn-ghost !px-3 !py-1.5">
                      Xem thiệp ↗
                    </a>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Shell>
  )
}
