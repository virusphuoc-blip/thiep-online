import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { CardView, type CardActions } from '../card/CardView'
import { Spinner } from '../components/ui'
import { NotConfigured } from '../components/RequireAuth'
import { firebaseConfigured } from '../lib/firebase'
import { applySeo } from '../lib/seo'
import type { Card, CardExtras } from '../lib/types'
import { displayNames } from '../card/names'
import { formatEvent } from '../lib/time'
import { getCategory, getTemplate } from '../templates'
import { usePlatformConfig } from '../lib/usePlatformConfig'
import * as db from '../lib/db'
import NotFound from './NotFound'
import { useOwnerPlan } from '../lib/usePlans'

const VIEW_KEY = (id: string) => `thiep-view-${id}`

export default function PublicCard() {
  const { slug = '' } = useParams()
  const catalog = usePlatformConfig()
  const [card, setCard] = useState<Card | null | undefined>(undefined)
  const [extras, setExtras] = useState<CardExtras>({ photos: [], moments: [], gifts: [], wishes: [] })
  const owner = useOwnerPlan(card?.ownerUid)

  useEffect(() => {
    if (!firebaseConfigured) return
    let alive = true
    const unsubs: (() => void)[] = []
    db.getCardBySlug(slug.toLowerCase())
      .then(async (c) => {
        if (!alive) return
        if (!c || c.hidden) {
          setCard(null)
          return
        }
        setCard(c)
        const [photos, moments] = await Promise.all([db.listPhotos(c.id), db.listMoments(c.id)])
        if (!alive) return
        setExtras((x) => ({ ...x, photos, moments }))
        unsubs.push(db.subscribeGifts(c.id, (gifts) => setExtras((x) => ({ ...x, gifts }))))
        unsubs.push(db.subscribeWishes(c.id, (wishes) => setExtras((x) => ({ ...x, wishes }))))
        try {
          const k = VIEW_KEY(c.id)
          const last = Number(sessionStorage.getItem(k) || 0)
          if (Date.now() - last > 30 * 60 * 1000) {
            sessionStorage.setItem(k, String(Date.now()))
            await db.bumpView(c.id)
          }
        } catch {
          /* bỏ qua lỗi đếm lượt xem */
        }
      })
      .catch(() => alive && setCard(null))
    return () => {
      alive = false
      unsubs.forEach((u) => u())
    }
  }, [slug])

  useEffect(() => {
    if (!card) return
    const t = getTemplate(card.template)
    const n = displayNames(card)
    applySeo({
      title: `${n.main} – ${card.tagline || getCategory(t.category).eventLabel}`,
      description: `${card.tagline || getCategory(t.category).eventLabel} · ${formatEvent(card.eventAt)} · ${card.venueName}. Mời bạn xem thiệp và xác nhận tham dự.`,
      image: card.avatar,
    })
  }, [card])

  if (!firebaseConfigured) return <NotConfigured />
  if (card === undefined || owner.loading || !catalog.loaded) return <Spinner full />
  if (card === null) return <NotFound message="Thiệp không tồn tại hoặc đã bị ẩn" />

  const actions: CardActions = {
    submitRsvp: (r) => db.submitRsvp(card.id, r),
    claimGift: (id, name) => db.claimGift(card.id, id, name),
    addSong: (song, name) => db.addSong(card.id, song, name),
  }
  return <CardView card={card} extras={extras} actions={actions} features={owner.features} />
}
