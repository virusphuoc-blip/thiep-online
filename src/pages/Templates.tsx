import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { TemplateThumb } from '../components/TemplateThumb'
import { applySeo } from '../lib/seo'
import { availableTemplates, categories, getCategory, type CategoryId } from '../templates'
import { usePlatformConfig } from '../lib/usePlatformConfig'

export default function Templates() {
  const [cat, setCat] = useState<CategoryId | 'all'>('all')
  usePlatformConfig()
  useEffect(() => {
    applySeo({ title: '100 mẫu thiệp online – Thiệp Online', description: 'Bộ sưu tập 100 mẫu thiệp cưới, đính hôn, sinh nhật, thôi nôi, đầy tháng, tân gia, khai trương, mừng thọ, tốt nghiệp, kỷ niệm ngày cưới.' })
  }, [])
  const cats = categories().filter((c) => availableTemplates(c.id).length > 0)
  const list = availableTemplates(cat === 'all' ? undefined : cat)
  return (
    <Shell>
      <div className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="text-2xl font-bold">Mẫu thiệp</h1>
        <p className="text-sm text-stone-600">Bấm vào mẫu để xem thử thiệp đầy đủ trên điện thoại.</p>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
          {[{ id: 'all' as const, name: 'Tất cả' }, ...cats].map((c) => (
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
        <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {list.map((t) => (
            <Link key={t.id} to={`/mau/${t.id}`} className="block">
              <TemplateThumb t={t} />
              <div className="mt-1.5 text-sm font-semibold">{t.name}</div>
              <div className="text-xs text-stone-500">{getCategory(t.category).name}</div>
            </Link>
          ))}
        </div>
      </div>
    </Shell>
  )
}
