import { useRef, useState } from 'react'
import { compressImage, isImageUrl } from '../lib/image'
import { LIMITS } from '../lib/types'

interface Props {
  value: string
  onChange: (v: string) => void
  kind: { maxDim: number; maxKB: number }
  label?: string
  round?: boolean
}

/** Chọn ảnh từ máy (tự nén ≤ 200 KB, lưu base64) hoặc dán link ảnh https. */
export function ImageInput({ value, onChange, kind, label, round }: Props) {
  const file = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const pick = async (f: File | undefined) => {
    if (!f) return
    setBusy(true)
    setErr('')
    try {
      onChange(await compressImage(f, kind))
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không xử lý được ảnh.')
    } finally {
      setBusy(false)
      if (file.current) file.current.value = ''
    }
  }

  return (
    <div>
      {label && <span className="label">{label}</span>}
      <div className="flex items-start gap-3">
        <div className={`flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden border border-dashed border-stone-300 bg-stone-50 ${round ? 'rounded-full' : 'rounded-lg'}`}>
          {value ? <img src={value} alt="" className="h-full w-full object-cover" /> : <span className="text-2xl text-stone-300">🖼️</span>}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-ghost !px-3 !py-1.5" disabled={busy} onClick={() => file.current?.click()}>
              {busy ? 'Đang nén…' : 'Chọn ảnh'}
            </button>
            {value && (
              <button type="button" className="btn-ghost !px-3 !py-1.5 text-rose-600" onClick={() => onChange('')}>
                Xóa
              </button>
            )}
          </div>
          <div className="flex gap-1">
            <input className="field !py-1.5 text-sm" placeholder="hoặc dán link ảnh https://…" value={url} onChange={(e) => setUrl(e.target.value)} />
            <button
              type="button"
              className="btn-ghost !px-3 !py-1.5"
              onClick={() => {
                if (!isImageUrl(url)) return setErr('Link ảnh phải bắt đầu bằng https://')
                setErr('')
                onChange(url.trim())
                setUrl('')
              }}
            >
              Dùng
            </button>
          </div>
        </div>
      </div>
      <p className="hint">Ảnh tải lên được tự nén, mỗi ảnh tối đa {LIMITS.imageKB} KB.</p>
      {err && <p className="mt-1 text-xs text-rose-600">{err}</p>}
      <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  )
}
