import { usePlatformConfig } from '../../lib/usePlatformConfig'
import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Shell } from '../../components/Shell'
import { Alert, Spinner } from '../../components/ui'
import { errMsg } from '../../lib/errors'
import { useAuth } from '../../auth/useAuth'
import { subscribeCard } from '../../lib/db'
import type { Card } from '../../lib/types'
import { applySeo } from '../../lib/seo'
import { InfoTab } from './tabs/InfoTab'
import { DesignTab } from './tabs/DesignTab'
import { AlbumTab } from './tabs/AlbumTab'
import { StoryTab } from './tabs/StoryTab'
import { GiftsTab } from './tabs/GiftsTab'
import { GuestsTab } from './tabs/GuestsTab'
import { WishesTab } from './tabs/WishesTab'
import { ShareTab } from './tabs/ShareTab'
import { useOwnerPlan } from '../../lib/usePlans'
import type { Features } from '../../lib/plans'
import { PlanBadge, VipLock } from '../../components/PlanBits'

const TABS = [
  { id: 'chia-se', label: 'Chia sẻ', C: ShareTab },
  { id: 'thong-tin', label: 'Thông tin', C: InfoTab },
  { id: 'giao-dien', label: 'Giao diện', C: DesignTab },
  { id: 'album', label: 'Album', C: AlbumTab },
  { id: 'cau-chuyen', label: 'Câu chuyện', C: StoryTab, need: 'timeline' as const },
  { id: 'qua', label: 'Mừng & quà', C: GiftsTab },
  { id: 'khach', label: 'Khách & check-in', C: GuestsTab },
  { id: 'loi-chuc', label: 'Lời chúc & bài hát', C: WishesTab },
] as const

export interface TabProps {
  card: Card
  features: Features
}

export default function Editor() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const { user, isPlatformAdmin } = useAuth()
  const catalog = usePlatformConfig()
  const [card, setCard] = useState<Card | null | undefined>(undefined)
  const [err, setErr] = useState('')
  const tab = TABS.find((t) => t.id === params.get('tab')) || TABS[0]
  const owner = useOwnerPlan(card?.ownerUid)

  useEffect(() => {
    applySeo({ title: 'Quản lý thiệp – Thiệp Online', description: 'Quản lý thiệp online của bạn.' })
    return subscribeCard(id, setCard, (e) => {
      setErr(errMsg(e))
      setCard(null)
    })
  }, [id])

  if (card === undefined || owner.loading || !catalog.loaded) return <Spinner full />
  const allowed = !!card && (card.ownerUid === user?.uid || isPlatformAdmin)
  if (!card || !allowed)
    return (
      <Shell>
        <div className="mx-auto max-w-md px-4 py-12 text-center">
          <h1 className="text-xl font-bold">Không tìm thấy thiệp</h1>
          <p className="mt-2 text-sm text-stone-600">{err || 'Thiệp không tồn tại hoặc bạn không có quyền quản lý thiệp này.'}</p>
          <Link to="/quan-ly" className="btn-primary mt-4">
            Về thiệp của tôi
          </Link>
        </div>
      </Shell>
    )

  const C = tab.C
  return (
    <Shell>
      <div className="mx-auto max-w-3xl px-4 py-5">
        <Link to={isPlatformAdmin && card.ownerUid !== user?.uid ? '/quan-tri' : '/quan-ly'} className="text-sm text-stone-500">
          ← {isPlatformAdmin && card.ownerUid !== user?.uid ? 'Quản trị nền tảng' : 'Thiệp của tôi'}
        </Link>
        <div className="mt-1 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold">{card.title}</h1>
            <p className="text-xs text-stone-500">
              👁 {card.views} lượt xem · ✅ {card.rsvpCount} RSVP {card.hidden && <b className="text-rose-600">· Đang bị ẩn</b>}
            </p>
            <div className="mt-1">
              <PlanBadge plan={owner.plan} expiresAt={owner.vipExpiresAt} />
            </div>
          </div>
          <a href={`/t/${card.slug}`} target="_blank" rel="noreferrer" className="btn-ghost shrink-0 !px-3 !py-1.5">
            Xem thiệp ↗
          </a>
        </div>
        {params.get('moi') && (
          <div className="mt-3">
            <Alert kind="success">🎉 Thiệp đã được tạo và đang hoạt động! Thêm album ảnh, câu chuyện… rồi chia sẻ link cho khách mời.</Alert>
          </div>
        )}
        {isPlatformAdmin && card.ownerUid !== user?.uid && (
          <div className="mt-3">
            <Alert kind="warn">Bạn đang sửa thiệp của khách ({card.ownerEmail}) với quyền quản trị nền tảng.</Alert>
          </div>
        )}
        <nav className="-mx-4 mt-4 flex gap-1 overflow-x-auto border-b border-stone-200 px-4" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={t.id === tab.id}
              onClick={() => setParams({ tab: t.id }, { replace: true })}
              className={`shrink-0 border-b-2 px-3 py-2 text-sm font-semibold ${t.id === tab.id ? 'border-pink-700 text-pink-800' : 'border-transparent text-stone-500'}`}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <div className="mt-4">
          {'need' in tab && !owner.features[tab.need] ? <VipLock /> : <C card={card} features={owner.features} />}
        </div>
      </div>
    </Shell>
  )
}
