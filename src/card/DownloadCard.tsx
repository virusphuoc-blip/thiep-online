import { useRef, useState } from 'react'
import type { Card } from '../lib/types'
import { SoloFront } from './CardFront'
import { errMsg } from '../lib/errors'

type Kind = 'png' | 'pdf'

/** Nút "Tải thiệp về": dựng mặt trước thiệp khổ cố định (ẩn sau trang) rồi xuất PNG/PDF phía trình duyệt. */
export function DownloadCard({
  card,
  png = true,
  pdf = true,
  clock = true,
  variant = 'card',
}: {
  card: Card
  png?: boolean
  pdf?: boolean
  clock?: boolean
  variant?: 'card' | 'app'
}) {
  const host = useRef<HTMLDivElement | null>(null)
  const [busy, setBusy] = useState<Kind | null>(null)
  const [err, setErr] = useState('')
  const btn = variant === 'card' ? 'tc-btn' : 'btn-primary'
  const btnO = variant === 'card' ? 'tc-btn-o' : 'btn-ghost'

  const run = async (kind: Kind) => {
    setBusy(kind)
    setErr('')
    try {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const el = host.current?.querySelector('.tc-solo') as HTMLElement | null
      if (!el) throw new Error('Chưa dựng được thiệp, vui lòng thử lại.')
      const d = await import('../lib/download')
      const name = `thiep-${card.slug || 'moi'}.${kind}`
      if (kind === 'png') await d.downloadPng(el, name)
      else await d.downloadPdf(el, name)
    } catch (e) {
      setErr(`Không tải được thiệp: ${errMsg(e)}`)
    } finally {
      setBusy(null)
    }
  }

  if (!png && !pdf) return null
  return (
    <div data-testid="download-card">
      <div className="flex flex-wrap justify-center gap-2">
        {png && (
          <button type="button" className={btn} disabled={!!busy} onClick={() => run('png')}>
            {busy === 'png' ? 'Đang tạo ảnh…' : '🖼 Tải thiệp về (PNG)'}
          </button>
        )}
        {pdf && (
          <button type="button" className={btnO} disabled={!!busy} onClick={() => run('pdf')}>
            {busy === 'pdf' ? 'Đang tạo PDF…' : '🖨 Tải PDF để in'}
          </button>
        )}
      </div>
      {err && <p className="mt-2 text-sm font-semibold text-red-500">{err}</p>}
      {busy && (
        <div ref={host} className="tc-export-host" aria-hidden>
          <SoloFront card={card} clock={clock} info width={480} />
        </div>
      )}
    </div>
  )
}
