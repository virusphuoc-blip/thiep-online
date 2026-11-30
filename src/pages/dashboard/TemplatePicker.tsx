import { useState } from 'react'
import { TemplateThumb } from '../../components/TemplateThumb'
import { CATEGORIES, TEMPLATES, getTemplate, type CategoryId } from '../../templates'
import { usePlatformConfig } from '../../lib/usePlatformConfig'

export function TemplatePicker({ value, onChange, lockCouple }: { value: string; onChange: (id: string) => void; lockCouple?: boolean }) {
  const { disabled } = usePlatformConfig()
  const [cat, setCat] = useState<CategoryId>(value ? getTemplate(value).category : 'cuoi')
  const coupleNow = value ? CATEGORIES.find((c) => c.id === getTemplate(value).category)?.couple : undefined
  const cats = CATEGORIES.filter((c) => !lockCouple || coupleNow === undefined || c.couple === coupleNow)
  const list = TEMPLATES.filter((t) => t.category === cat && (!disabled.includes(t.id) || t.id === value))
  return (
    <div>
      <div className="flex gap-2 overflow-x-auto pb-2">
        {cats.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium ${cat === c.id ? 'border-pink-700 bg-pink-700 text-white' : 'border-stone-300 bg-white'}`}
          >
            {c.name}
          </button>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {list.map((t) => (
          <button key={t.id} type="button" onClick={() => onChange(t.id)} className="text-left" aria-pressed={t.id === value} data-template={t.id}>
            <TemplateThumb t={t} selected={t.id === value} />
            <div className="mt-1 text-xs font-semibold leading-tight">{t.name}</div>
          </button>
        ))}
      </div>
      {lockCouple && <p className="hint">Chỉ đổi được sang mẫu cùng loại (thiệp đôi / thiệp một chủ tiệc) để giữ nguyên thông tin.</p>}
    </div>
  )
}
