import { BUILTIN_CATEGORIES, BUILTIN_TEMPLATES, COLOR_RE, FONTS, type Category, type Effect, type Layout, type SectionStyle, type Template } from './index'

export const LAYOUTS: { id: Layout; name: string }[] = [
  { id: 'center', name: 'Căn giữa' },
  { id: 'frame', name: 'Khung viền' },
  { id: 'split', name: 'Chia đôi' },
  { id: 'arch', name: 'Mái vòm' },
  { id: 'banner', name: 'Băng rôn' },
  { id: 'polaroid', name: 'Ảnh polaroid' },
]
export const SECTIONS: { id: SectionStyle; name: string }[] = [
  { id: 'card', name: 'Thẻ bo góc' },
  { id: 'line', name: 'Kẻ đường' },
  { id: 'boxed', name: 'Hộp viền' },
]
export const EFFECTS: { id: Effect; name: string }[] = [
  { id: 'petals', name: 'Cánh hoa rơi' },
  { id: 'confetti', name: 'Pháo giấy' },
  { id: 'sparkles', name: 'Lấp lánh' },
  { id: 'hearts', name: 'Trái tim' },
  { id: 'balloons', name: 'Bóng bay' },
]
export const COLOR_KEYS = ['bg', 'surface', 'primary', 'accent', 'text', 'muted', 'border'] as const

/** Dữ liệu quản trị lưu ở Firestore platform/catalog. */
export interface CatalogDoc {
  /** Danh sách danh mục theo thứ tự hiển thị (gồm cả danh mục đã xóa mềm). */
  categories?: Category[]
  /** Chỉnh sửa / xóa mềm mẫu có sẵn, theo id mẫu. */
  overrides?: Record<string, Partial<Template>>
  /** Mẫu do quản trị tạo thêm. */
  custom?: Template[]
}

interface State {
  doc: CatalogDoc
  categories: Category[]
  templates: Template[]
  disabled: string[]
}

const ID_RE = /^[a-z0-9][a-z0-9-]{0,58}[a-z0-9]$/
const str = (v: unknown, max: number): v is string => typeof v === 'string' && v.length <= max
const fontOk = (v: unknown): v is string => typeof v === 'string' && FONTS.some((f) => f.name === v)

function normCategory(raw: unknown, base?: Category): Category | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  if (!str(o.id, 60) || !ID_RE.test(o.id)) return null
  const fb: Category = base || { ...BUILTIN_CATEGORIES[1], id: o.id, couple: false, hostLabel: 'Chủ tiệc', hostPlaceholder: 'VD: Gia đình anh Minh', taglinePlaceholder: 'VD: Tiệc mừng', eventLabel: 'Buổi tiệc', defaultMessage: 'Trân trọng kính mời quý khách đến chung vui cùng chúng tôi.', storyTitle: 'Câu chuyện', giftTitle: 'Quà mong muốn', bankTitle: 'Gửi quà mừng online', name: o.id }
  const pick = (k: keyof Category, max: number) => (str(o[k], max) ? (o[k] as string) : (fb[k] as string))
  return {
    id: o.id,
    name: pick('name', 60).trim() || fb.name,
    couple: typeof o.couple === 'boolean' ? o.couple : fb.couple,
    hostLabel: pick('hostLabel', 80),
    hostPlaceholder: pick('hostPlaceholder', 120),
    taglinePlaceholder: pick('taglinePlaceholder', 120),
    eventLabel: pick('eventLabel', 80),
    defaultMessage: pick('defaultMessage', 1500),
    storyTitle: pick('storyTitle', 80),
    giftTitle: pick('giftTitle', 80),
    bankTitle: pick('bankTitle', 80),
    ...(o.deleted === true ? { deleted: true } : {}),
  }
}

/** Ghép dữ liệu chỉnh sửa vào mẫu gốc, bỏ qua giá trị không hợp lệ. */
function mergeTemplate(base: Template, raw: unknown): Template {
  const t: Template = { ...base, colors: { ...base.colors }, fonts: { ...base.fonts } }
  if (!raw || typeof raw !== 'object') return t
  const o = raw as Record<string, unknown>
  if (str(o.name, 80) && o.name.trim()) t.name = o.name.trim()
  if (str(o.category, 60) && ID_RE.test(o.category)) t.category = o.category
  if (str(o.description, 300)) t.description = o.description
  if (o.colors && typeof o.colors === 'object')
    for (const k of COLOR_KEYS) {
      const v = (o.colors as Record<string, unknown>)[k]
      if (typeof v === 'string' && COLOR_RE.test(v)) t.colors[k] = v
    }
  if (o.fonts && typeof o.fonts === 'object') {
    const f = o.fonts as Record<string, unknown>
    if (fontOk(f.heading)) t.fonts.heading = f.heading
    if (fontOk(f.body)) t.fonts.body = f.body
  }
  if (LAYOUTS.some((l) => l.id === o.layout)) t.layout = o.layout as Layout
  if (SECTIONS.some((l) => l.id === o.section)) t.section = o.section as SectionStyle
  if (EFFECTS.some((l) => l.id === o.effect)) t.effect = o.effect as Effect
  if (str(o.ornament, 8)) t.ornament = o.ornament
  if (str(o.pattern, 600) && !/[;{}<>]|url\(/i.test(o.pattern)) t.pattern = o.pattern || 'none'
  if (str(o.music, 30)) t.music = o.music
  if (str(o.radius, 8) && /^\d{1,2}px$/.test(o.radius)) t.radius = o.radius
  if (o.deleted === true) t.deleted = true
  else if (o.deleted === false) delete t.deleted
  return t
}

export function buildCatalog(doc: CatalogDoc | null | undefined, disabled: string[] = []): State {
  const d: CatalogDoc = doc && typeof doc === 'object' ? doc : {}
  const cats: Category[] = []
  const seen = new Set<string>()
  for (const raw of Array.isArray(d.categories) ? d.categories : []) {
    const id = (raw as Category)?.id
    const c = normCategory(raw, BUILTIN_CATEGORIES.find((b) => b.id === id))
    if (c && !seen.has(c.id)) {
      seen.add(c.id)
      cats.push(c)
    }
  }
  for (const b of BUILTIN_CATEGORIES) if (!seen.has(b.id)) cats.push(b)
  const ov = d.overrides && typeof d.overrides === 'object' ? d.overrides : {}
  const templates = BUILTIN_TEMPLATES.map((t) => mergeTemplate(t, ov[t.id]))
  const ids = new Set(templates.map((t) => t.id))
  for (const raw of Array.isArray(d.custom) ? d.custom : []) {
    const id = (raw as Template)?.id
    if (!str(id, 60) || !ID_RE.test(id) || ids.has(id)) continue
    const base = BUILTIN_TEMPLATES.find((t) => t.id === (raw as { base?: string }).base) || BUILTIN_TEMPLATES[0]
    const t = mergeTemplate({ ...base, id, custom: true }, raw)
    ids.add(id)
    templates.push(t)
  }
  for (const t of templates) if (!cats.some((c) => c.id === t.category)) t.category = cats[0].id
  return { doc: d, categories: cats, templates, disabled: Array.isArray(disabled) ? disabled.filter((x) => typeof x === 'string') : [] }
}

let state: State | null = null
let ready = false
const listeners = new Set<() => void>()
let version = 0
const st = () => (state ??= buildCatalog(null))

export function applyCatalog(doc: CatalogDoc | null | undefined, disabled: string[]) {
  state = buildCatalog(doc, disabled)
  ready = true
  version++
  listeners.forEach((l) => l())
}

export function markCatalogReady() {
  if (ready) return
  ready = true
  version++
  listeners.forEach((l) => l())
}

export const catalogReady = () => ready
export const catalogVersion = () => version
export function subscribeCatalog(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

/** Dữ liệu gốc đang áp dụng (để quản trị chỉnh sửa rồi lưu lại). */
export const catalogDoc = (): CatalogDoc => st().doc
export const disabledTemplates = (): string[] => st().disabled

/** Danh mục theo thứ tự hiển thị (mặc định bỏ danh mục đã xóa). */
export function categories(includeDeleted = false): Category[] {
  return st().categories.filter((c) => includeDeleted || !c.deleted)
}

export function getCategory(id: string): Category {
  return st().categories.find((c) => c.id === id) || BUILTIN_CATEGORIES.find((c) => c.id === id) || st().categories[0]
}

/** Mọi mẫu (mặc định bỏ mẫu đã xóa). */
export function allTemplates(includeDeleted = false): Template[] {
  return st().templates.filter((t) => includeDeleted || (!t.deleted && !getCategory(t.category).deleted))
}

/** Tìm mẫu theo id, kể cả mẫu đã xóa để thiệp cũ vẫn hiển thị đúng. */
export function getTemplate(id: string): Template {
  return st().templates.find((t) => t.id === id) || BUILTIN_TEMPLATES.find((t) => t.id === id) || st().templates[0]
}

export function hasTemplate(id: string, includeDeleted = false): boolean {
  return allTemplates(includeDeleted).some((t) => t.id === id)
}

/** Mẫu khách được chọn khi tạo thiệp: chưa xóa và đang bật. */
export function isTemplateAvailable(id: string): boolean {
  return hasTemplate(id) && !st().disabled.includes(id)
}

export function availableTemplates(cat?: string): Template[] {
  return allTemplates().filter((t) => !st().disabled.includes(t.id) && (!cat || t.category === cat))
}

export function templatesOf(cat: string): Template[] {
  return allTemplates().filter((t) => t.category === cat)
}
