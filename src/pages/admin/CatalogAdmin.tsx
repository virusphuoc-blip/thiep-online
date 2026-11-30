import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { TemplateThumb } from '../../components/TemplateThumb'
import { MUSIC_PRESETS } from '../../card/music'
import { errMsg } from '../../lib/errors'
import { saveCatalog, savePlatformConfig } from '../../lib/db'
import { slugify } from '../../lib/slug'
import { usePlatformConfig } from '../../lib/usePlatformConfig'
import {
  BUILTIN_CATEGORIES,
  BUILTIN_TEMPLATES,
  COLOR_KEYS,
  EFFECTS,
  FONTS,
  LAYOUTS,
  SECTIONS,
  allTemplates,
  applyCatalog,
  catalogDoc,
  categories,
  getCategory,
  type CatalogDoc,
  type Category,
  type Template,
} from '../../templates'

const COLOR_NAMES: Record<(typeof COLOR_KEYS)[number], string> = { bg: 'Nền', surface: 'Nền khối', primary: 'Màu chính', accent: 'Màu nhấn', text: 'Chữ', muted: 'Chữ phụ', border: 'Viền' }

type Notify = { ok: (m: string) => void; err: (m: string) => void }

function fields(t: Template) {
  const { name, category, description, colors, fonts, layout, section, ornament, pattern, effect, music, radius } = t
  return { name, category, description, colors, fonts, layout, section, ornament, pattern, effect, music, radius, deleted: !!t.deleted }
}

function withTemplate(doc: CatalogDoc, t: Template): CatalogDoc {
  if (BUILTIN_TEMPLATES.some((b) => b.id === t.id)) return { ...doc, overrides: { ...(doc.overrides || {}), [t.id]: fields(t) } }
  const custom = [...(doc.custom || [])]
  const item = { id: t.id, ...fields(t) } as Template
  const i = custom.findIndex((c) => c.id === t.id)
  if (i >= 0) custom[i] = item
  else custom.push(item)
  return { ...doc, custom }
}

function uniqueId(base: string, taken: (id: string) => boolean) {
  const b = (slugify(base) || 'mau').slice(0, 50).replace(/-+$/, '')
  let id = b
  for (let i = 2; taken(id) || id.length < 2; i++) id = `${b}-${i}`
  return id
}

async function persist(doc: CatalogDoc, disabled: string[]) {
  await saveCatalog(doc)
  applyCatalog(doc, disabled)
}

export function TemplatesAdmin({ usage, notify }: { usage: Record<string, number>; notify: Notify }) {
  const { disabled } = usePlatformConfig()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [status, setStatus] = useState<'all' | 'on' | 'off' | 'deleted'>('all')
  const [editing, setEditing] = useState<{ t: Template; isNew: boolean } | null>(null)
  const [busy, setBusy] = useState(false)

  const cats = categories()
  const live = allTemplates()
  const all = allTemplates(true)
  const total = live.length
  const list = useMemo(() => {
    const s = slugify(q)
    return all.filter((t) => {
      const gone = !!t.deleted || !!getCategory(t.category).deleted
      if (status === 'deleted' ? !gone : gone) return false
      if (status === 'on' && disabled.includes(t.id)) return false
      if (status === 'off' && !disabled.includes(t.id)) return false
      if (cat !== 'all' && t.category !== cat) return false
      return !s || slugify(`${t.name} ${t.id} ${t.description}`).includes(s)
    })
  }, [all, q, cat, status, disabled])

  const run = async (fn: () => Promise<unknown>, msg: string) => {
    setBusy(true)
    try {
      await fn()
      notify.ok(msg)
      return true
    } catch (e) {
      notify.err(errMsg(e))
      return false
    } finally {
      setBusy(false)
    }
  }

  const saveTemplate = (t: Template, msg: string) => run(() => persist(withTemplate(catalogDoc(), t), disabled), msg)

  const toggle = (id: string) => {
    const next = disabled.includes(id) ? disabled.filter((x) => x !== id) : [...disabled, id]
    if (live.every((t) => next.includes(t.id))) return notify.err('Cần bật ít nhất 1 mẫu.')
    run(async () => {
      await savePlatformConfig({ disabledTemplates: next })
      applyCatalog(catalogDoc(), next)
    }, 'Đã lưu cấu hình mẫu.')
  }

  const remove = (t: Template) => {
    if (live.length <= 1) return notify.err('Cần giữ lại ít nhất 1 mẫu.')
    const n = usage[t.id] || 0
    if (!confirm(`Xóa mẫu “${t.name}”?${n ? ` ${n} thiệp đang dùng mẫu này vẫn hiển thị bình thường.` : ''} Có thể khôi phục trong mục “Đã xóa”.`)) return
    saveTemplate({ ...t, deleted: true }, 'Đã xóa mẫu.')
  }

  const startNew = () => {
    const base = live[0] || BUILTIN_TEMPLATES[0]
    setEditing({ isNew: true, t: { ...base, colors: { ...base.colors }, fonts: { ...base.fonts }, id: '', name: '', description: '', category: cat !== 'all' ? cat : base.category, custom: true, deleted: undefined } })
  }

  const submit = async (t: Template, isNew: boolean) => {
    if (!t.name.trim()) return notify.err('Nhập tên mẫu.')
    const item = isNew ? { ...t, id: uniqueId(t.name, (id) => all.some((x) => x.id === id) || BUILTIN_TEMPLATES.some((x) => x.id === id)), custom: true } : t
    if (await saveTemplate(item, isNew ? `Đã thêm mẫu “${item.name}”.` : 'Đã lưu mẫu.')) setEditing(null)
  }

  if (editing) return <TemplateEditor key={editing.t.id || 'new'} initial={editing.t} isNew={editing.isNew} busy={busy} onCancel={() => setEditing(null)} onSave={submit} />

  return (
    <div className="mt-3 space-y-3">
      <div className="card !p-3">
        <p className="text-sm">
          Tổng số mẫu: <b data-testid="template-total" className="text-lg text-pink-800">{total}</b> · đang bật {live.filter((t) => !disabled.includes(t.id)).length} · {cats.length} danh mục
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
          {cats.map((c) => (
            <span key={c.id} className="rounded-full bg-stone-100 px-2 py-0.5" data-cat-count={c.id}>
              {c.name}: <b>{live.filter((t) => t.category === c.id).length}</b>
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <input className="field !w-auto flex-1" placeholder="Tìm mẫu theo tên, mã, mô tả…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm mẫu" />
        <select className="field !w-auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Lọc theo danh mục">
          <option value="all">Tất cả danh mục</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select className="field !w-auto" value={status} onChange={(e) => setStatus(e.target.value as typeof status)} aria-label="Lọc trạng thái">
          <option value="all">Mọi trạng thái</option>
          <option value="on">Đang bật</option>
          <option value="off">Đã tắt</option>
          <option value="deleted">Đã xóa</option>
        </select>
        <button type="button" className="btn-primary" onClick={startNew}>
          + Thêm mẫu
        </button>
      </div>
      <p className="text-xs text-stone-500">
        Hiển thị {list.length} mẫu. Tắt hoặc xóa mẫu chỉ ẩn khỏi danh sách chọn khi tạo thiệp mới; thiệp đang dùng mẫu đó vẫn hiển thị bình thường.
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {list.map((t) => {
          const on = !disabled.includes(t.id)
          const gone = !!t.deleted || !!getCategory(t.category).deleted
          return (
            <li key={t.id} className={`card !p-2 ${on && !gone ? '' : 'opacity-60'}`} data-template-row={t.id}>
              <Link to={`/mau/${t.id}`} target="_blank" title="Xem trước">
                <TemplateThumb t={t} />
              </Link>
              <p className="mt-1 text-xs font-semibold leading-tight">{t.name}</p>
              <p className="truncate text-[10px] text-stone-400">
                {t.id} · {usage[t.id] || 0} thiệp{t.custom ? ' · tự tạo' : ''}
              </p>
              <select className="field mt-1 !px-1 !py-1 text-xs" value={t.category} disabled={busy} aria-label="Đổi danh mục" onChange={(e) => saveTemplate({ ...t, category: e.target.value }, `Đã chuyển “${t.name}” sang ${getCategory(e.target.value).name}.`)}>
                {cats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
                {getCategory(t.category).deleted && <option value={t.category}>{getCategory(t.category).name} (đã xóa)</option>}
              </select>
              <div className="mt-1 flex flex-wrap items-center gap-1 text-xs">
                {gone ? (
                  t.deleted && (
                    <button type="button" className="btn-ghost !px-2 !py-0.5 text-xs" disabled={busy} onClick={() => saveTemplate({ ...t, deleted: false }, 'Đã khôi phục mẫu.')}>
                      Khôi phục
                    </button>
                  )
                ) : (
                  <label className="flex items-center gap-1">
                    <input type="checkbox" checked={on} disabled={busy} onChange={() => toggle(t.id)} className="accent-pink-700" />
                    {on ? 'Bật' : 'Tắt'}
                  </label>
                )}
                <Link to={`/mau/${t.id}`} target="_blank" className="btn-ghost !px-2 !py-0.5 text-xs">
                  Xem
                </Link>
                <button type="button" className="btn-ghost !px-2 !py-0.5 text-xs" onClick={() => setEditing({ t, isNew: false })}>
                  Sửa
                </button>
                {!t.deleted && (
                  <button type="button" className="btn-ghost !px-2 !py-0.5 text-xs text-rose-600" disabled={busy} onClick={() => remove(t)}>
                    Xóa
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>
      {list.length === 0 && <p className="py-6 text-center text-sm text-stone-500">Không có mẫu nào.</p>}
    </div>
  )
}

function TemplateEditor({ initial, isNew, busy, onCancel, onSave }: { initial: Template; isNew: boolean; busy: boolean; onCancel: () => void; onSave: (t: Template, isNew: boolean) => void }) {
  const [t, setT] = useState<Template>(initial)
  const set = (p: Partial<Template>) => setT((x) => ({ ...x, ...p }))
  const base = (id: string) => {
    const b = allTemplates(true).find((x) => x.id === id)
    if (b) setT((x) => ({ ...b, colors: { ...b.colors }, fonts: { ...b.fonts }, id: x.id, name: x.name, description: x.description, category: x.category, custom: x.custom, deleted: x.deleted }))
  }
  return (
    <div className="mt-3 grid gap-4 sm:grid-cols-[1fr_200px]">
      <form
        className="card space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          onSave(t, isNew)
        }}
      >
        <h2 className="font-bold">{isNew ? 'Thêm mẫu mới' : `Sửa mẫu “${initial.name}”`}</h2>
        {isNew && (
          <label className="block text-sm">
            Sao chép kiểu từ mẫu
            <select className="field" defaultValue="" onChange={(e) => base(e.target.value)}>
              <option value="">— Giữ kiểu hiện tại —</option>
              {allTemplates().map((x) => (
                <option key={x.id} value={x.id}>
                  {getCategory(x.category).name} · {x.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="block text-sm">
          Tên mẫu
          <input className="field" required maxLength={80} value={t.name} onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label className="block text-sm">
          Danh mục
          <select className="field" value={t.category} onChange={(e) => set({ category: e.target.value })}>
            {categories().map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Mô tả
          <textarea className="field" maxLength={300} rows={2} value={t.description} onChange={(e) => set({ description: e.target.value })} />
        </label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {COLOR_KEYS.map((k) => (
            <label key={k} className="text-xs">
              {COLOR_NAMES[k]}
              <input type="color" className="block h-9 w-full cursor-pointer rounded border border-stone-300" value={t.colors[k]} onChange={(e) => set({ colors: { ...t.colors, [k]: e.target.value } })} />
            </label>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          {(['heading', 'body'] as const).map((k) => (
            <label key={k} className="text-sm">
              {k === 'heading' ? 'Font tiêu đề' : 'Font nội dung'}
              <select className="field" value={t.fonts[k]} onChange={(e) => set({ fonts: { ...t.fonts, [k]: e.target.value } })}>
                {FONTS.map((f) => (
                  <option key={f.name}>{f.name}</option>
                ))}
              </select>
            </label>
          ))}
          <label className="text-sm">
            Bố cục ảnh bìa
            <select className="field" value={t.layout} onChange={(e) => set({ layout: e.target.value as Template['layout'] })}>
              {LAYOUTS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Kiểu khối nội dung
            <select className="field" value={t.section} onChange={(e) => set({ section: e.target.value as Template['section'] })}>
              {SECTIONS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Hiệu ứng
            <select className="field" value={t.effect} onChange={(e) => set({ effect: e.target.value as Template['effect'] })}>
              {EFFECTS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Nhạc nền mặc định
            <select className="field" value={t.music} onChange={(e) => set({ music: e.target.value })}>
              {MUSIC_PRESETS.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            Biểu tượng
            <input className="field" maxLength={8} value={t.ornament} onChange={(e) => set({ ornament: e.target.value })} />
          </label>
          <label className="text-sm">
            Bo góc (px)
            <input className="field" type="number" min={0} max={40} value={parseInt(t.radius) || 0} onChange={(e) => set({ radius: `${Math.max(0, Math.min(40, Number(e.target.value) || 0))}px` })} />
          </label>
        </div>
        <div className="flex gap-2">
          <button type="submit" className="btn-primary" disabled={busy}>
            {isNew ? 'Thêm mẫu' : 'Lưu mẫu'}
          </button>
          <button type="button" className="btn-ghost" onClick={onCancel}>
            Hủy
          </button>
          {!isNew && (
            <Link to={`/mau/${t.id}`} target="_blank" className="btn-ghost ml-auto">
              Xem trước đầy đủ
            </Link>
          )}
        </div>
      </form>
      <div>
        <p className="mb-1 text-xs font-semibold text-stone-500">Xem trước</p>
        <TemplateThumb t={t} />
      </div>
    </div>
  )
}

export function CategoriesAdmin({ notify }: { notify: Notify }) {
  const { disabled } = usePlatformConfig()
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState<{ c: Category; isNew: boolean } | null>(null)
  const list = categories(true)
  const live = allTemplates()

  const save = async (next: Category[], msg: string) => {
    setBusy(true)
    try {
      await persist({ ...catalogDoc(), categories: next }, disabled)
      notify.ok(msg)
      return true
    } catch (e) {
      notify.err(errMsg(e))
      return false
    } finally {
      setBusy(false)
    }
  }
  const replace = (c: Category) => list.map((x) => (x.id === c.id ? c : x))
  const move = (i: number, d: number) => {
    const next = [...list]
    const j = i + d
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    save(next, 'Đã sắp xếp lại danh mục.')
  }
  const remove = (c: Category) => {
    if (list.filter((x) => !x.deleted).length <= 1) return notify.err('Cần giữ lại ít nhất 1 danh mục.')
    const n = live.filter((t) => t.category === c.id).length
    if (!confirm(`Xóa danh mục “${c.name}”?${n ? ` ${n} mẫu trong danh mục sẽ bị ẩn theo (chuyển mẫu sang danh mục khác trước nếu muốn giữ).` : ''} Thiệp đã tạo vẫn hiển thị bình thường.`)) return
    save(replace({ ...c, deleted: true }), 'Đã xóa danh mục.')
  }
  const submit = async (c: Category, isNew: boolean) => {
    if (!c.name.trim()) return notify.err('Nhập tên danh mục.')
    const item = { ...c, name: c.name.trim() }
    if (isNew) item.id = uniqueId(c.name, (id) => list.some((x) => x.id === id) || BUILTIN_CATEGORIES.some((x) => x.id === id))
    if (await save(isNew ? [...list, item] : replace(item), isNew ? `Đã thêm danh mục “${item.name}”.` : 'Đã lưu danh mục.')) setEditing(null)
  }

  if (editing) return <CategoryEditor initial={editing.c} isNew={editing.isNew} busy={busy} onCancel={() => setEditing(null)} onSave={submit} />

  return (
    <div className="mt-3 space-y-3">
      <div className="flex items-center gap-2">
        <p className="flex-1 text-sm text-stone-600">
          {list.filter((c) => !c.deleted).length} danh mục · thứ tự dưới đây là thứ tự khách thấy. Danh mục chưa có mẫu nào đang bật sẽ tự ẩn với khách.
        </p>
        <button type="button" className="btn-primary" onClick={() => setEditing({ isNew: true, c: { ...BUILTIN_CATEGORIES[2], id: '', name: '' } })}>
          + Thêm danh mục
        </button>
      </div>
      <ul className="space-y-2">
        {list.map((c, i) => (
          <li key={c.id} className={`card flex flex-wrap items-center gap-2 !p-3 ${c.deleted ? 'opacity-60' : ''}`} data-category-row={c.id}>
            <div className="flex flex-col">
              <button type="button" className="px-1 text-xs" disabled={busy || i === 0} onClick={() => move(i, -1)} aria-label="Lên">
                ▲
              </button>
              <button type="button" className="px-1 text-xs" disabled={busy || i === list.length - 1} onClick={() => move(i, 1)} aria-label="Xuống">
                ▼
              </button>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">
                {c.name} {c.deleted && <span className="rounded bg-stone-200 px-1.5 text-[10px]">Đã xóa</span>}
              </p>
              <p className="text-xs text-stone-500">
                {c.id} · {live.filter((t) => t.category === c.id).length} mẫu · {c.couple ? 'thiệp đôi (cô dâu & chú rể)' : 'một chủ tiệc'}
              </p>
            </div>
            <button type="button" className="btn-ghost !px-2.5 !py-1 text-xs" onClick={() => setEditing({ c, isNew: false })}>
              Sửa / đổi tên
            </button>
            {c.deleted ? (
              <button type="button" className="btn-ghost !px-2.5 !py-1 text-xs" disabled={busy} onClick={() => save(replace({ ...c, deleted: undefined }), 'Đã khôi phục danh mục.')}>
                Khôi phục
              </button>
            ) : (
              <button type="button" className="btn-ghost !px-2.5 !py-1 text-xs text-rose-600" disabled={busy} onClick={() => remove(c)}>
                Xóa
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

const CAT_FIELDS: [keyof Category, string, number][] = [
  ['hostLabel', 'Nhãn người mời', 80],
  ['hostPlaceholder', 'Gợi ý người mời', 120],
  ['taglinePlaceholder', 'Gợi ý dòng tiêu đề', 120],
  ['eventLabel', 'Tên sự kiện', 80],
  ['storyTitle', 'Tiêu đề phần câu chuyện', 80],
  ['giftTitle', 'Tiêu đề danh sách quà', 80],
  ['bankTitle', 'Tiêu đề mừng online', 80],
]

function CategoryEditor({ initial, isNew, busy, onCancel, onSave }: { initial: Category; isNew: boolean; busy: boolean; onCancel: () => void; onSave: (c: Category, isNew: boolean) => void }) {
  const [c, setC] = useState<Category>(initial)
  const used = !isNew && allTemplates(true).some((t) => t.category === c.id)
  return (
    <form
      className="card mt-3 space-y-3"
      onSubmit={(e) => {
        e.preventDefault()
        onSave(c, isNew)
      }}
    >
      <h2 className="font-bold">{isNew ? 'Thêm danh mục' : `Sửa danh mục “${initial.name}”`}</h2>
      <label className="block text-sm">
        Tên danh mục
        <input className="field" required maxLength={60} value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="accent-pink-700" checked={c.couple} disabled={used} onChange={(e) => setC({ ...c, couple: e.target.checked })} />
        Thiệp đôi (nhập tên cô dâu & chú rể){used && <span className="text-xs text-stone-500"> – không đổi được khi danh mục đã có mẫu</span>}
      </label>
      <div className="grid gap-2 sm:grid-cols-2">
        {CAT_FIELDS.map(([k, label, max]) => (
          <label key={k} className="text-sm">
            {label}
            <input className="field" maxLength={max} value={String(c[k] ?? '')} onChange={(e) => setC({ ...c, [k]: e.target.value })} />
          </label>
        ))}
      </div>
      <label className="block text-sm">
        Lời mời mặc định
        <textarea className="field" rows={3} maxLength={1500} value={c.defaultMessage} onChange={(e) => setC({ ...c, defaultMessage: e.target.value })} />
      </label>
      <div className="flex gap-2">
        <button type="submit" className="btn-primary" disabled={busy}>
          {isNew ? 'Thêm danh mục' : 'Lưu danh mục'}
        </button>
        <button type="button" className="btn-ghost" onClick={onCancel}>
          Hủy
        </button>
      </div>
    </form>
  )
}
