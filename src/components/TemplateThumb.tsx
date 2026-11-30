import { fontFamily, getCategory, type Template } from '../templates'

export function TemplateThumb({ t, selected }: { t: Template; selected?: boolean }) {
  const c = t.colors
  const couple = getCategory(t.category).couple
  return (
    <div
      className={`relative flex aspect-[3/4] flex-col items-center justify-center overflow-hidden p-3 text-center ${selected ? 'ring-4 ring-pink-600' : ''}`}
      style={{ background: t.pattern === 'none' ? c.bg : `${t.pattern}, ${c.bg}`, backgroundColor: c.bg, color: c.text, borderRadius: 10 }}
    >
      {t.layout === 'banner' && <div className="absolute inset-x-0 top-0 h-1/3" style={{ background: c.primary }} />}
      {t.layout === 'frame' && <div className="absolute inset-2 border-2" style={{ borderColor: c.accent }} />}
      <div className="relative text-lg" style={{ color: c.accent }}>
        {t.ornament}
      </div>
      <div className="relative mt-1 text-[22px] leading-tight" style={{ fontFamily: fontFamily(t.fonts.heading), color: t.layout === 'banner' ? c.primary : c.primary }}>
        {couple ? 'An & Hà' : getCategory(t.category).name}
      </div>
      <div className="relative mt-2 h-10 w-10 rounded-full" style={{ background: `linear-gradient(135deg, ${c.primary}, ${c.accent})`, borderRadius: t.layout === 'arch' ? '999px 999px 6px 6px' : t.layout === 'polaroid' ? 2 : 999 }} />
      <div className="relative mt-2 text-[10px] font-semibold uppercase tracking-widest" style={{ color: c.muted, fontFamily: fontFamily(t.fonts.body) }}>
        20 · 12 · 2026
      </div>
    </div>
  )
}
