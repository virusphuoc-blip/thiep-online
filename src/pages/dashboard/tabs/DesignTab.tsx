import { useState } from 'react'
import { Alert } from '../../../components/ui'
import { updateCard } from '../../../lib/db'
import { CUSTOM_FONTS, PALETTE, fontFamily, getTemplate } from '../../../templates'
import { MUSIC_PRESETS, MusicPlayer } from '../../../card/music'
import { TemplatePicker } from '../TemplatePicker'
import type { TabProps } from '../Editor'
import { VipLock } from '../../../components/PlanBits'
import { useSave } from './useSave'

export function DesignTab({ card, features: f }: TabProps) {
  const [template, setTemplate] = useState(card.template)
  const [color, setColor] = useState(card.color)
  const [font, setFont] = useState(card.font)
  const [music, setMusic] = useState(card.music)
  const [effects, setEffects] = useState(card.effects)
  const [demo, setDemo] = useState<MusicPlayer | null>(null)
  const { busy, msg, run } = useSave()
  const t = getTemplate(template)

  const playDemo = (id: string) => {
    demo?.dispose()
    const p = MUSIC_PRESETS.find((m) => m.id === id)
    if (!p) return setDemo(null)
    const pl = new MusicPlayer(p)
    pl.start()
    setDemo(pl)
    window.setTimeout(() => pl.dispose(), 8000)
  }

  return (
    <div className="space-y-4">
      <section className="card">
        <h2 className="font-semibold">Mẫu thiệp</h2>
        <div className="mt-2">
          <TemplatePicker value={template} onChange={setTemplate} lockCouple />
        </div>
      </section>

      <section className="card">
        {!f.custom && <VipLock />}
        <fieldset disabled={!f.custom} className="contents">
        <h2 className="font-semibold">Màu chủ đạo</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setColor('')}
            className={`flex h-9 items-center gap-1 rounded-full border px-3 text-xs font-semibold ${!color ? 'border-pink-700 ring-2 ring-pink-300' : 'border-stone-300'}`}
          >
            <span className="h-4 w-4 rounded-full" style={{ background: t.colors.primary }} /> Màu của mẫu
          </button>
          {PALETTE.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Màu ${c}`}
              aria-pressed={color === c}
              onClick={() => setColor(c)}
              className={`h-9 w-9 rounded-full border-2 ${color === c ? 'border-stone-900 ring-2 ring-offset-2' : 'border-white shadow'}`}
              style={{ background: c }}
            />
          ))}
        </div>
      </fieldset>
      </section>

      <section className="card">
        {!f.custom && <VipLock />}
        <fieldset disabled={!f.custom} className="contents">
        <h2 className="font-semibold">Font chữ tiêu đề</h2>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setFont('')}
            className={`rounded-lg border px-3 py-2 text-left ${!font ? 'border-pink-700 bg-pink-50' : 'border-stone-300'}`}
            style={{ fontFamily: fontFamily(t.fonts.heading) }}
          >
            <span className="text-xl">Minh &amp; Hà</span>
            <span className="block font-sans text-[11px] text-stone-500">Mặc định ({t.fonts.heading})</span>
          </button>
          {CUSTOM_FONTS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFont(f)}
              aria-pressed={font === f}
              className={`rounded-lg border px-3 py-2 text-left ${font === f ? 'border-pink-700 bg-pink-50' : 'border-stone-300'}`}
              style={{ fontFamily: fontFamily(f) }}
            >
              <span className="text-xl">Minh &amp; Hà</span>
              <span className="block font-sans text-[11px] text-stone-500">{f}</span>
            </button>
          ))}
        </div>
      </fieldset>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Nhạc nền & hiệu ứng</h2>
        <label className="block">
          <span className="label">Nhạc nền (tự soạn, miễn phí bản quyền)</span>
          <div className="flex gap-2">
            <select className="field" value={music} onChange={(e) => setMusic(e.target.value)}>
              <option value="">Không dùng nhạc</option>
              {MUSIC_PRESETS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
            <button type="button" className="btn-ghost shrink-0" disabled={!music} onClick={() => playDemo(music)}>
              ▶ Nghe thử
            </button>
          </div>
        </label>
        <label className="flex items-center justify-between gap-3">
          <span>
            <span className="block text-sm font-medium">Hiệu ứng mở thiệp</span>
            <span className="hint block">Pháo giấy / hoa rơi nhẹ khi khách mở thiệp</span>
          </span>
          <input type="checkbox" className="h-5 w-5 accent-pink-700" checked={effects && f.effects} disabled={!f.effects} onChange={(e) => setEffects(e.target.checked)} />
        </label>
        {!f.effects && <VipLock>Hiệu ứng mở thiệp chỉ có ở gói VIP.</VipLock>}
        <label className="hidden">
        </label>
      </section>

      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <button
        type="button"
        className="btn-primary w-full"
        disabled={busy}
        onClick={() => {
          demo?.dispose()
          run(() => updateCard(card.id, { template, color: f.custom ? color : card.color, font: f.custom ? font : card.font, music, effects: f.effects ? effects : card.effects }))
        }}
      >
        {busy ? 'Đang lưu…' : 'Lưu giao diện'}
      </button>
    </div>
  )
}
