import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert } from '../../../components/ui'
import { useAuth } from '../../../auth/useAuth'
import { changeSlug, deleteCard, setHidden } from '../../../lib/db'
import { cardUrl } from '../../../lib/env'
import { copyText } from '../../../lib/clipboard'
import { QrCodes, ShareBar } from '../../../card/sections'
import { themeOf } from '../../../card/theme'
import { SlugField, type SlugState } from '../SlugField'
import type { TabProps } from '../Editor'
import { useSave } from './useSave'
import { DownloadCard } from '../../../card/DownloadCard'
import { maskCard } from '../../../card/mask'
import { VipLock } from '../../../components/PlanBits'

export function ShareTab({ card, features: f }: TabProps) {
  const { isPlatformAdmin, user } = useAuth()
  const nav = useNavigate()
  const [slug, setSlug] = useState(card.slug)
  const [slugState, setSlugState] = useState<SlugState>('ok')
  const [copied, setCopied] = useState(false)
  const { busy, msg, run } = useSave()
  const onState = useCallback((s: SlugState) => setSlugState(s), [])
  const url = cardUrl(card.slug)
  const { style, primary } = themeOf(card)

  return (
    <div className="space-y-4">
      <section className="card space-y-3">
        <h2 className="font-semibold">Link thiệp</h2>
        <div className="flex gap-2">
          <input className="field text-sm" readOnly value={url} onFocus={(e) => e.target.select()} />
          <button
            type="button"
            className="btn-primary shrink-0"
            onClick={async () => {
              setCopied(await copyText(url))
              setTimeout(() => setCopied(false), 2000)
            }}
          >
            {copied ? 'Đã chép ✓' : 'Sao chép'}
          </button>
        </div>
        {f.share && (
          <div className="tc rounded-xl !min-h-0 p-3" style={style}>
            <ShareBar url={url} title={card.title} />
          </div>
        )}
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Tải thiệp về</h2>
        <p className="hint">Mặt trước thiệp đúng mẫu, màu, font đã chọn – ảnh PNG chất lượng cao hoặc PDF khổ A5 để in.</p>
        <DownloadCard card={maskCard(card, { photos: [], moments: [], gifts: [], wishes: [] }, f).card} png={f.png} pdf={f.pdf} clock={f.countdown} variant="app" />
        {!f.pdf && <VipLock>Tải PDF để in chỉ có ở gói VIP.</VipLock>}
        {!f.png && <p className="hint">Tải PNG đang tạm tắt với gói Thường.</p>}
      </section>

      <section className="card">
        <h2 className="font-semibold">Mã QR để in thiệp giấy</h2>
        <div className="tc mt-2 rounded-xl !min-h-0 p-3" style={style}>
          <QrCodes card={card} primary={primary} />
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="font-semibold">Đổi tên link</h2>
        <SlugField value={slug} onChange={setSlug} onState={onState} current={card.slug} eventAt={card.eventAt} />
        <p className="hint">Lưu ý: link cũ sẽ ngừng hoạt động, mã QR đã in cũng cần in lại.</p>
        {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
        <button
          type="button"
          className="btn-primary w-full"
          disabled={busy || slug === card.slug || slugState !== 'ok'}
          onClick={() => run(() => changeSlug(card, slug), 'Đã đổi tên link.')}
        >
          Lưu tên link
        </button>
      </section>

      <section className="card space-y-2 border-rose-200">
        <h2 className="font-semibold text-rose-700">Vùng nguy hiểm</h2>
        {isPlatformAdmin && (
          <button type="button" className="btn-ghost w-full" onClick={() => setHidden(card.id, !card.hidden)}>
            {card.hidden ? 'Hiện lại thiệp' : 'Ẩn thiệp (quản trị)'}
          </button>
        )}
        <button
          type="button"
          className="btn-danger w-full"
          disabled={busy}
          onClick={async () => {
            if (prompt(`Xóa vĩnh viễn thiệp và toàn bộ RSVP, lời chúc, ảnh? Gõ "${card.slug}" để xác nhận.`) !== card.slug) return
            const ok = await run(() => deleteCard(card), 'Đã xóa thiệp.')
            if (ok) nav(isPlatformAdmin && card.ownerUid !== user?.uid ? '/quan-tri' : '/quan-ly', { replace: true })
          }}
        >
          Xóa thiệp
        </button>
      </section>
    </div>
  )
}
