import { useEffect, useRef, useState } from 'react'
import type { Html5Qrcode } from 'html5-qrcode'

const REGION_ID = 'thiep-qr-reader'

/** Quét mã QR bằng camera (thư viện html5-qrcode) hoặc từ ảnh chụp sẵn. */
export function Scanner({ onScan, onClose }: { onScan: (text: string) => void; onClose: () => void }) {
  const qr = useRef<Html5Qrcode | null>(null)
  const last = useRef({ text: '', at: 0 })
  const cb = useRef(onScan)
  const [err, setErr] = useState('')
  const [running, setRunning] = useState(false)
  useEffect(() => {
    cb.current = onScan
  }, [onScan])

  const emit = (text: string) => {
    const now = Date.now()
    if (text === last.current.text && now - last.current.at < 3000) return
    last.current = { text, at: now }
    cb.current(text)
  }

  useEffect(() => {
    let alive = true
    import('html5-qrcode').then(({ Html5Qrcode }) => {
      if (!alive) return
      const inst = new Html5Qrcode(REGION_ID, { verbose: false })
      qr.current = inst
      inst
        .start({ facingMode: 'environment' }, { fps: 10, qrbox: { width: 230, height: 230 } }, (text) => emit(text), () => {})
        .then(() => alive && setRunning(true))
        .catch(() => alive && setErr('Không mở được camera. Hãy cho phép truy cập camera, hoặc chọn ảnh mã QR bên dưới.'))
    })
    return () => {
      alive = false
      const inst = qr.current
      if (inst?.isScanning) inst.stop().catch(() => {})
    }
  }, [])

  const scanFile = async (f: File | undefined) => {
    if (!f || !qr.current) return
    try {
      if (qr.current.isScanning) {
        await qr.current.stop()
        setRunning(false)
      }
      emit(await qr.current.scanFile(f, false))
    } catch {
      setErr('Không đọc được mã QR trong ảnh.')
    }
  }

  return (
    <div className="space-y-2">
      <div id={REGION_ID} className="mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-xl bg-stone-900" />
      {running && <p className="text-center text-xs text-stone-500">Đưa mã QR của khách vào khung hình…</p>}
      {err && <p className="text-center text-xs text-rose-600">{err}</p>}
      <div className="flex justify-center gap-2">
        <label className="btn-ghost cursor-pointer !px-3 !py-1.5">
          Chọn ảnh QR
          <input type="file" accept="image/*" className="hidden" onChange={(e) => scanFile(e.target.files?.[0])} />
        </label>
        <button type="button" className="btn-ghost !px-3 !py-1.5" onClick={onClose}>
          Đóng máy quét
        </button>
      </div>
    </div>
  )
}
