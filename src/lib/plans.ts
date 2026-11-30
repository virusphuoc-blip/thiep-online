export type Plan = 'free' | 'vip'

export const ADMIN_ZALO = '0988474228'
export const PLAN_LABEL: Record<Plan, string> = { free: 'Thường', vip: 'VIP' }

export const FEATURES = [
  { key: 'countdown', label: 'Đồng hồ đếm ngược', free: true },
  { key: 'album', label: 'Album ảnh', free: true },
  { key: 'mapqr', label: 'Bản đồ + mã QR (thiệp & địa điểm)', free: true },
  { key: 'rsvp', label: 'Xác nhận tham dự (RSVP)', free: true },
  { key: 'guestbook', label: 'Sổ lưu bút', free: true },
  { key: 'share', label: 'Chia sẻ Zalo/Facebook/Messenger', free: true },
  { key: 'png', label: 'Tải thiệp PNG', free: true },
  { key: 'calendar', label: 'Thêm vào Google Calendar', free: true },
  { key: 'bank', label: 'Mừng cưới online (VietQR)', free: false },
  { key: 'timeline', label: 'Timeline câu chuyện', free: false },
  { key: 'checkin', label: 'Check-in khách mời bằng QR', free: false },
  { key: 'gifts', label: 'Danh sách quà mong muốn', free: false },
  { key: 'custom', label: 'Tùy chỉnh màu chủ đạo + font', free: false },
  { key: 'live', label: 'Link livestream', free: false },
  { key: 'songs', label: 'Yêu cầu bài hát', free: false },
  { key: 'effects', label: 'Hiệu ứng mở thiệp', free: false },
  { key: 'pdf', label: 'Tải thiệp PDF', free: false },
] as const

export type FeatureKey = (typeof FEATURES)[number]['key']
export type Features = Record<FeatureKey, boolean>

export interface PlansConfig {
  freeMaxCards: number
  freeFeatures: Features
}

export const DEFAULT_FREE_FEATURES = Object.fromEntries(FEATURES.map((f) => [f.key, f.free])) as Features
export const DEFAULT_PLANS: PlansConfig = { freeMaxCards: 10, freeFeatures: DEFAULT_FREE_FEATURES }
export const ALL_FEATURES = Object.fromEntries(FEATURES.map((f) => [f.key, true])) as Features

export function normalizePlans(d: unknown): PlansConfig {
  const o = (d && typeof d === 'object' ? d : {}) as { freeMaxCards?: unknown; freeFeatures?: Record<string, unknown> }
  const max = typeof o.freeMaxCards === 'number' && o.freeMaxCards >= 1 ? Math.floor(o.freeMaxCards) : DEFAULT_PLANS.freeMaxCards
  const ff = { ...DEFAULT_FREE_FEATURES }
  for (const f of FEATURES) if (typeof o.freeFeatures?.[f.key] === 'boolean') ff[f.key] = o.freeFeatures[f.key] as boolean
  return { freeMaxCards: max, freeFeatures: ff }
}

/** VIP chỉ có hiệu lực khi còn hạn; hết hạn tính như gói Thường. */
export function effectivePlan(vipExpiresAt: number | null | undefined, now = Date.now()): Plan {
  return vipExpiresAt && vipExpiresAt > now ? 'vip' : 'free'
}

export function featuresFor(plan: Plan, plans: PlansConfig): Features {
  return plan === 'vip' ? ALL_FEATURES : plans.freeFeatures
}

export function canCreateCard(plan: Plan, plans: PlansConfig, count: number): boolean {
  return plan === 'vip' || count < plans.freeMaxCards
}

export function addMonths(from: number, months: number): number {
  const d = new Date(from)
  d.setMonth(d.getMonth() + months)
  return d.getTime()
}

export function zaloLink(phone = ADMIN_ZALO): string {
  return `https://zalo.me/${phone}`
}

export function cardLimitMessage(max: number): string {
  return `Gói Thường chỉ tạo được tối đa ${max} thiệp. Liên hệ quản trị qua Zalo ${ADMIN_ZALO} để nâng cấp VIP.`
}

export const VIP_MESSAGE = `Tính năng dành cho gói VIP — liên hệ quản trị qua Zalo ${ADMIN_ZALO} để nâng cấp.`
