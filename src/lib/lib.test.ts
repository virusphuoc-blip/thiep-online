import { DEFAULT_PLANS, canCreateCard, effectivePlan, featuresFor, normalizePlans } from './plans'
import { describe, expect, it } from 'vitest'
import { slugify, slugVariants, validateSlug } from './slug'
import { googleCalendarUrl, remaining } from './time'
import { checkinPayload, parseCheckin } from './qr'
import { directionsUrl } from './maps'
import { BUILTIN_TEMPLATES, FONTS, allTemplates, applyCatalog, availableTemplates, buildCatalog, categories, getCategory, getTemplate, hasTemplate, isTemplateAvailable } from '../templates'
import { MUSIC_PRESETS } from '../card/music'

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
  it('đủ 100 mẫu, id duy nhất, mỗi danh mục thêm 5 mẫu', () => {
    expect(BUILTIN_TEMPLATES).toHaveLength(100)
    expect(new Set(BUILTIN_TEMPLATES.map((t) => t.id)).size).toBe(100)
    const count = Object.fromEntries(categories().map((c) => [c.id, allTemplates().filter((t) => t.category === c.id).length]))
    expect(count).toEqual({ cuoi: 23, 'dinh-hon': 9, 'sinh-nhat': 12, 'thoi-noi': 9, 'day-thang': 7, 'tan-gia': 8, 'khai-truong': 8, 'mung-tho': 9, 'tot-nghiep': 8, 'ky-niem': 7 })
  })
  it('mọi mẫu dùng đúng font, nhạc, màu của engine', () => {
    for (const t of BUILTIN_TEMPLATES) {
      expect(FONTS.some((f) => f.name === t.fonts.heading), t.id).toBe(true)
      expect(FONTS.some((f) => f.name === t.fonts.body), t.id).toBe(true)
      expect(MUSIC_PRESETS.some((m) => m.id === t.music), t.id).toBe(true)
      expect(Object.values(t.colors).every((c) => /^#[0-9a-f]{6}$/i.test(c)), t.id).toBe(true)
    }
  })
  it('danh mục & mẫu do quản trị chỉnh: thêm, đổi tên, sắp xếp, xóa mềm', () => {
    const cats = categories().map((c) => ({ ...c }))
    cats.reverse()
    cats[0].name = 'Kỷ niệm cưới'
    applyCatalog(
      {
        categories: [...cats, { ...getCategory('sinh-nhat'), id: 'tat-nien', name: 'Tiệc tất niên' }],
        overrides: { 'cuoi-hien-dai': { category: 'tat-nien', name: 'Tối giản công ty' }, 'cuoi-hoa-hong': { deleted: true }, 'cuoi-bien-xanh': { colors: { bg: 'red; x' } as never } },
        custom: [{ ...BUILTIN_TEMPLATES[3], id: 'tat-nien-vang', name: 'Tất niên vàng', category: 'tat-nien' }, { ...BUILTIN_TEMPLATES[3], id: 'Bad Id' }],
      },
      ['tat-nien-vang'],
    )
    expect(categories()[0]).toMatchObject({ id: 'ky-niem', name: 'Kỷ niệm cưới' })
    expect(categories().at(-1)?.id).toBe('tat-nien')
    expect(getTemplate('cuoi-hien-dai')).toMatchObject({ category: 'tat-nien', name: 'Tối giản công ty' })
    expect(getTemplate('cuoi-bien-xanh').colors.bg).toBe(BUILTIN_TEMPLATES.find((t) => t.id === 'cuoi-bien-xanh')!.colors.bg)
    expect(hasTemplate('cuoi-hoa-hong')).toBe(false)
    expect(getTemplate('cuoi-hoa-hong').id).toBe('cuoi-hoa-hong')
    expect(hasTemplate('tat-nien-vang')).toBe(true)
    expect(hasTemplate('Bad Id', true)).toBe(false)
    expect(isTemplateAvailable('tat-nien-vang')).toBe(false)
    expect(allTemplates()).toHaveLength(100)
    expect(availableTemplates('tat-nien').map((t) => t.id)).toEqual(['cuoi-hien-dai'])
    applyCatalog({ categories: categories(true).map((c) => (c.id === 'tat-nien' ? { ...c, deleted: true } : c)) }, [])
    expect(categories().some((c) => c.id === 'tat-nien')).toBe(false)
    expect(getCategory('tat-nien').name).toBe('Tiệc tất niên')
    applyCatalog(null, [])
    expect(allTemplates()).toHaveLength(100)
    expect(buildCatalog(null).templates[0]).not.toBe(BUILTIN_TEMPLATES[0])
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
