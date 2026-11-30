import type { CardInput } from '../../lib/db'

export type InfoFields = Pick<
  CardInput,
  'groom' | 'bride' | 'host' | 'tagline' | 'eventAt' | 'venueName' | 'venueAddress' | 'mapUrl' | 'message' | 'avatar' | 'liveUrl'
>

export function infoErrors(v: InfoFields, couple: boolean): string | null {
  if (couple ? !v.groom.trim() || !v.bride.trim() : !v.host.trim()) return couple ? 'Vui lòng nhập tên chú rể và cô dâu.' : 'Vui lòng nhập tên chủ tiệc.'
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v.eventAt)) return 'Vui lòng chọn ngày giờ sự kiện.'
  if (!v.venueName.trim()) return 'Vui lòng nhập tên địa điểm.'
  if (v.mapUrl && !/^https:\/\//.test(v.mapUrl)) return 'Link Google Maps phải bắt đầu bằng https://'
  if (v.liveUrl && !/^https:\/\//.test(v.liveUrl)) return 'Link livestream phải bắt đầu bằng https://'
  return null
}
