import { useState } from 'react'
import { TemplateThumb } from '../../components/TemplateThumb'
import { allTemplates, categories, getCategory, getTemplate, isTemplateAvailable, type CategoryId } from '../../templates'
import { usePlatformConfig } from '../../lib/usePlatformConfig'

export function TemplatePicker({ value, onChange, lockCouple }: { value: string; onChange: (id: string) => void; lockCouple?: boolean }) {
  usePlatformConfig()
  const shown = (t: { id: string }) => isTemplateAvailable(t.id) || t.id === value
  const coupleNow = value ? getCategory(getTemplate(value).category).couple : undefined
  const cats = categories().filter((c) => (!lockCouple || coupleNow === undefined || c.couple === coupleNow) && allTemplates(true).some((t) => t.category === c.id && shown(t)))
  const [catRaw, setCat] = useState<CategoryId>(value ? getTemplate(value).category : 'cuoi')
  const cat = cats.some((c) => c.id === catRaw) ? catRaw : cats[0]?.id || catRaw
  const list = allTemplates(true).filter((t) => t.category === cat && shown(t))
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
