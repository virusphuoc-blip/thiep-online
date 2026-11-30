const e = import.meta.env

export const PLATFORM_ADMIN_EMAIL = 'virusphuoc@gmail.com'
export const USE_EMULATOR = e.VITE_FIREBASE_EMULATOR === '1'

/** Gốc dùng cho link thiệp và mã QR. Đổi hosting/tên miền chỉ cần đặt VITE_SITE_URL, không sửa code. */
export function siteUrl(): string {
  const v = (e.VITE_SITE_URL || '').trim()
  return (v || window.location.origin).replace(/\/+$/, '')
}

export function cardUrl(slug: string): string {
  return `${siteUrl()}/t/${slug}`
}

export function cardUrlLabel(slug: string): string {
  return cardUrl(slug).replace(/^https?:\/\//, '')
}
