/** Mọi ngày giờ sự kiện được hiểu theo giờ Việt Nam (UTC+7). */
export const VN_OFFSET = '+07:00'

export function eventDate(eventAt: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(eventAt)) return null
  const d = new Date(`${eventAt}:00${VN_OFFSET}`)
  return Number.isNaN(d.getTime()) ? null : d
}

const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy']

export interface EventParts {
  weekday: string
  day: string
  month: string
  year: string
  time: string
}

export function eventParts(eventAt: string): EventParts | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(eventAt)
  if (!m) return null
  const [, y, mo, d, h, mi] = m
  const wd = new Date(Date.UTC(+y, +mo - 1, +d)).getUTCDay()
  return { weekday: WEEKDAYS[wd], day: d, month: mo, year: y, time: `${h}:${mi}` }
}

export function formatEvent(eventAt: string): string {
  const p = eventParts(eventAt)
  if (!p) return ''
  return `${p.time} · ${p.weekday}, ngày ${p.day}/${p.month}/${p.year}`
}

export interface Remaining {
  days: number
  hours: number
  minutes: number
  seconds: number
  past: boolean
}

export function remaining(target: Date, now: Date = new Date()): Remaining {
  const diff = target.getTime() - now.getTime()
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, past: true }
  const s = Math.floor(diff / 1000)
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    past: false,
  }
}

function utcStamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
}

/** Link "Thêm vào Google Calendar" (mặc định sự kiện kéo dài 3 giờ). */
export function googleCalendarUrl(opts: { title: string; eventAt: string; location: string; details: string; hours?: number }): string {
  const start = eventDate(opts.eventAt)
  if (!start) return ''
  const end = new Date(start.getTime() + (opts.hours ?? 3) * 3600_000)
  const p = new URLSearchParams({
    action: 'TEMPLATE',
    text: opts.title,
    dates: `${utcStamp(start)}/${utcStamp(end)}`,
    location: opts.location,
    details: opts.details,
    ctz: 'Asia/Ho_Chi_Minh',
  })
  return `https://calendar.google.com/calendar/render?${p.toString()}`
}
