import type { Card, CardExtras } from '../lib/types'
import type { Features } from '../lib/plans'

/** Ẩn dữ liệu của tính năng mà gói hiện tại không có (VIP hết hạn = Thường). */
export function maskCard(card: Card, extras: CardExtras, f: Features): { card: Card; extras: CardExtras } {
  return {
    card: {
      ...card,
      color: f.custom ? card.color : '',
      font: f.custom ? card.font : '',
      liveUrl: f.live ? card.liveUrl : '',
      effects: f.effects && card.effects,
      bank: f.bank ? card.bank : { bin: '', accountNo: '', accountName: '' },
    },
    extras: {
      ...extras,
      photos: f.album ? extras.photos : [],
      moments: f.timeline ? extras.moments : [],
      gifts: f.gifts ? extras.gifts : [],
      wishes: f.guestbook ? extras.wishes : [],
    },
  }
}
