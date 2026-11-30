import { DEFAULT_PLANS, canCreateCard, effectivePlan, featuresFor, normalizePlans } from './plans'
import { describe, expect, it } from 'vitest'
import { slugify, slugVariants, validateSlug } from './slug'
import { googleCalendarUrl, remaining } from './time'
import { checkinPayload, parseCheckin } from './qr'
import { directionsUrl } from './maps'
import { TEMPLATES, CATEGORIES } from '../templates'

describe('slug', () => {
  it('sinh tên link không dấu', () => {
    expect(slugify('Minh Anh & Thu Hà')).toBe('minh-anh-va-thu-ha')
    expect(slugify('Đặng Đức')).toBe('dang-duc')
  })
  it('kiểm tra định dạng + tên giữ lại', () => {
    expect(validateSlug('an-ha')).toBeNull()
    expect(validateSlug('ab')).not.toBeNull()
    expect(validateSlug('quan-tri')).not.toBeNull()
    expect(validateSlug('-abc')).not.toBeNull()
  })
  it('gợi ý biến thể khi trùng', () => {
    expect(slugVariants('an-ha', '2027-02-14T10:00')[0]).toBe('an-ha-1402')
  })
  it('gói: VIP hết hạn tính như Thường, giới hạn thiệp, cấu hình mặc định', () => {
    const now = Date.now()
    expect(effectivePlan(now + 1000, now)).toBe('vip')
    expect(effectivePlan(now - 1000, now)).toBe('free')
    expect(effectivePlan(null, now)).toBe('free')
    const plans = normalizePlans({ freeMaxCards: 10, freeFeatures: { bank: true, rsvp: false, foo: 1 } })
    expect(plans.freeFeatures.bank).toBe(true)
    expect(plans.freeFeatures.rsvp).toBe(false)
    expect(plans.freeFeatures.pdf).toBe(false)
    expect(normalizePlans(undefined)).toEqual(DEFAULT_PLANS)
    expect(canCreateCard('free', plans, 9)).toBe(true)
    expect(canCreateCard('free', plans, 10)).toBe(false)
    expect(canCreateCard('vip', plans, 999)).toBe(true)
    expect(Object.values(featuresFor('vip', plans)).every(Boolean)).toBe(true)
  })
})

describe('lịch & thời gian', () => {
  it('Google Calendar dùng giờ Việt Nam', () => {
    const u = new URL(googleCalendarUrl({ title: 'Tiệc cưới', eventAt: '2027-02-14T17:30', location: 'Hà Nội', details: 'x' }))
    expect(u.hostname).toBe('calendar.google.com')
    expect(u.pathname).toBe('/calendar/render')
    expect(u.searchParams.get('dates')).toBe('20270214T103000Z/20270214T133000Z')
    expect(u.searchParams.get('location')).toBe('Hà Nội')
  })
  it('đếm ngược', () => {
    const r = remaining(new Date('2027-01-02T00:00:00Z'), new Date('2027-01-01T00:00:00Z'))
    expect(r.days).toBe(1)
  })
  it('gói: VIP hết hạn tính như Thường, giới hạn thiệp, cấu hình mặc định', () => {
    const now = Date.now()
    expect(effectivePlan(now + 1000, now)).toBe('vip')
    expect(effectivePlan(now - 1000, now)).toBe('free')
    expect(effectivePlan(null, now)).toBe('free')
    const plans = normalizePlans({ freeMaxCards: 10, freeFeatures: { bank: true, rsvp: false, foo: 1 } })
    expect(plans.freeFeatures.bank).toBe(true)
    expect(plans.freeFeatures.rsvp).toBe(false)
    expect(plans.freeFeatures.pdf).toBe(false)
    expect(normalizePlans(undefined)).toEqual(DEFAULT_PLANS)
    expect(canCreateCard('free', plans, 9)).toBe(true)
    expect(canCreateCard('free', plans, 10)).toBe(false)
    expect(canCreateCard('vip', plans, 999)).toBe(true)
    expect(Object.values(featuresFor('vip', plans)).every(Boolean)).toBe(true)
  })
})

describe('QR check-in + chỉ đường', () => {
  it('mã check-in đọc ngược được', () => {
    expect(parseCheckin(checkinPayload('card01AB', 'rsvp01CD'))).toEqual({ cardId: 'card01AB', rsvpId: 'rsvp01CD' })
    expect(parseCheckin('https://x.vn')).toBeNull()
  })
  it('chỉ đường không cần API key', () => {
    expect(directionsUrl('', 'Nhà hàng', 'Hà Nội')).toContain('google.com/maps/dir/?api=1&destination=')
  })
  it('gói: VIP hết hạn tính như Thường, giới hạn thiệp, cấu hình mặc định', () => {
    const now = Date.now()
    expect(effectivePlan(now + 1000, now)).toBe('vip')
    expect(effectivePlan(now - 1000, now)).toBe('free')
    expect(effectivePlan(null, now)).toBe('free')
    const plans = normalizePlans({ freeMaxCards: 10, freeFeatures: { bank: true, rsvp: false, foo: 1 } })
    expect(plans.freeFeatures.bank).toBe(true)
    expect(plans.freeFeatures.rsvp).toBe(false)
    expect(plans.freeFeatures.pdf).toBe(false)
    expect(normalizePlans(undefined)).toEqual(DEFAULT_PLANS)
    expect(canCreateCard('free', plans, 9)).toBe(true)
    expect(canCreateCard('free', plans, 10)).toBe(false)
    expect(canCreateCard('vip', plans, 999)).toBe(true)
    expect(Object.values(featuresFor('vip', plans)).every(Boolean)).toBe(true)
  })
})

describe('mẫu thiệp', () => {
  it('đủ 50 mẫu, id duy nhất, đúng số lượng mỗi loại', () => {
    expect(TEMPLATES).toHaveLength(50)
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(50)
    const count = Object.fromEntries(CATEGORIES.map((c) => [c.id, TEMPLATES.filter((t) => t.category === c.id).length]))
    expect(count).toEqual({ cuoi: 18, 'dinh-hon': 4, 'sinh-nhat': 7, 'thoi-noi': 4, 'day-thang': 2, 'tan-gia': 3, 'khai-truong': 3, 'mung-tho': 4, 'tot-nghiep': 3, 'ky-niem': 2 })
  })
  it('gói: VIP hết hạn tính như Thường, giới hạn thiệp, cấu hình mặc định', () => {
    const now = Date.now()
    expect(effectivePlan(now + 1000, now)).toBe('vip')
    expect(effectivePlan(now - 1000, now)).toBe('free')
    expect(effectivePlan(null, now)).toBe('free')
    const plans = normalizePlans({ freeMaxCards: 10, freeFeatures: { bank: true, rsvp: false, foo: 1 } })
    expect(plans.freeFeatures.bank).toBe(true)
    expect(plans.freeFeatures.rsvp).toBe(false)
    expect(plans.freeFeatures.pdf).toBe(false)
    expect(normalizePlans(undefined)).toEqual(DEFAULT_PLANS)
    expect(canCreateCard('free', plans, 9)).toBe(true)
    expect(canCreateCard('free', plans, 10)).toBe(false)
    expect(canCreateCard('vip', plans, 999)).toBe(true)
    expect(Object.values(featuresFor('vip', plans)).every(Boolean)).toBe(true)
  })
})
