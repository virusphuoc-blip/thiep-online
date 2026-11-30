import type { ReactNode } from 'react'
import { ADMIN_ZALO, PLAN_LABEL, cardLimitMessage, zaloLink, type Plan } from '../lib/plans'

export function ZaloLink() {
  return (
    <a href={zaloLink()} target="_blank" rel="noreferrer" className="font-semibold text-pink-700 underline">
      Zalo {ADMIN_ZALO}
    </a>
  )
}

export function CardLimitNotice({ max }: { max: number }) {
  return (
    <div role="alert" className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
      <b>Đã đạt giới hạn gói Thường.</b> {cardLimitMessage(max).split(`Zalo ${ADMIN_ZALO}`)[0]}
      <ZaloLink /> để nâng cấp VIP.
    </div>
  )
}

export function VipLock({ children }: { children?: ReactNode }) {
  return (
    <div data-testid="vip-lock" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
      <b>👑 Tính năng VIP.</b> {children || 'Gói Thường chưa dùng được tính năng này.'} Liên hệ quản trị qua <ZaloLink /> để nâng cấp.
    </div>
  )
}

export function PlanBadge({ plan, expiresAt }: { plan: Plan; expiresAt?: number | null }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${plan === 'vip' ? 'bg-amber-100 text-amber-800' : 'bg-stone-100 text-stone-600'}`}>
      {plan === 'vip' ? '👑' : ''} Gói {PLAN_LABEL[plan]}
      {plan === 'vip' && expiresAt ? ` · đến ${new Date(expiresAt).toLocaleDateString('vi-VN')}` : ''}
    </span>
  )
}
