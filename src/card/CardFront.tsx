import type { Card } from '../lib/types'
import type { Template } from '../templates'
import { cardUrlLabel } from '../lib/env'
import { formatEvent } from '../lib/time'
import { Hero } from './Hero'
import { FlipClock } from './FlipClock'
import { themeOf } from './theme'

/** Mặt trước thiệp: phần đầu theo mẫu + đồng hồ đếm ngược lớn + thời gian/địa điểm (dùng để xem và tải PNG/PDF). */
export function CardFront({ card, t, clock = true, info = false }: { card: Card; t: Template; clock?: boolean; info?: boolean }) {
  return (
    <div className="tc-front" data-card-front>
      <Hero card={card} t={t} />
      {clock && (
        <div className="tc-clock">
          <p className="tc-flip-title">Đếm ngược đến ngày vui</p>
          <FlipClock eventAt={card.eventAt} />
        </div>
      )}
      {info && (
        <div className="tc-front-info">
          <p className="font-semibold">{formatEvent(card.eventAt)}</p>
          {card.venueName && <p className="tc-head mt-1 text-xl">{card.venueName}</p>}
          {card.venueAddress && <p className="tc-muted mt-1 text-xs">{card.venueAddress}</p>}
          {card.slug && <p className="tc-muted mt-3 text-[11px] tracking-wide">{cardUrlLabel(card.slug)}</p>}
        </div>
      )}
    </div>
  )
}

/** Mặt trước thiệp đứng riêng (có màu/font của mẫu), dùng ở trang tạo thiệp và khi xuất ảnh. */
export function SoloFront({ card, clock = true, info = false, width }: { card: Card; clock?: boolean; info?: boolean; width?: number }) {
  const { t, style } = themeOf(card)
  return (
    <div className="tc tc-solo" style={{ ...style, ...(width ? { width } : {}) }} data-template={t.id}>
      <CardFront card={card} t={t} clock={clock} info={info} />
    </div>
  )
}
