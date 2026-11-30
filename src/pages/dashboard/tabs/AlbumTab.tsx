import { useEffect, useRef, useState } from 'react'
import { Alert, Spinner } from '../../../components/ui'
import { errMsg } from '../../../lib/errors'
import { deletePhoto, freeSlot, listPhotos, setPhoto } from '../../../lib/db'
import { IMAGE_LIMITS, compressImage, isImageUrl } from '../../../lib/image'
import { LIMITS, type Photo } from '../../../lib/types'
import type { TabProps } from '../Editor'
import { VipLock } from '../../../components/PlanBits'

export function AlbumTab({ card, features: f }: TabProps) {
  const [photos, setPhotos] = useState<Photo[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null)
  const [url, setUrl] = useState('')
  const file = useRef<HTMLInputElement>(null)

  const reload = () => listPhotos(card.id).then(setPhotos)
  useEffect(() => {
    listPhotos(card.id)
      .then(setPhotos)
      .catch((e) => setMsg({ kind: 'error', text: errMsg(e) }))
  }, [card.id])

  const add = async (sources: (File | string)[]) => {
    if (!photos) return
    setBusy(true)
    setMsg(null)
    const used = photos.map((p) => p.id)
    let added = 0
    const errors: string[] = []
    try {
      for (const s of sources) {
        const id = freeSlot('p', used, LIMITS.photos)
        if (!id) {
          errors.push(`Album tối đa ${LIMITS.photos} ảnh.`)
          break
        }
        try {
          const src = typeof s === 'string' ? s : await compressImage(s, IMAGE_LIMITS.photo)
          await setPhoto(card.id, id, src)
          used.push(id)
          added++
        } catch (e) {
          errors.push(`${typeof s === 'string' ? 'Link' : s.name}: ${errMsg(e)}`)
        }
      }
      await reload()
    } finally {
      setBusy(false)
      if (file.current) file.current.value = ''
    }
    setMsg(errors.length ? { kind: 'error', text: `Đã thêm ${added} ảnh. ${errors.join(' ')}` } : { kind: 'success', text: `Đã thêm ${added} ảnh.` })
  }

  const remove = async (id: string) => {
    if (!confirm('Xóa ảnh này khỏi album?')) return
    setBusy(true)
    try {
      await deletePhoto(card.id, id)
      await reload()
    } catch (e) {
      setMsg({ kind: 'error', text: errMsg(e) })
    } finally {
      setBusy(false)
    }
  }

  if (!f.album) return <VipLock>Album ảnh đang tạm tắt với gói Thường.</VipLock>
  if (!photos) return <Spinner full />
  const full = photos.length >= LIMITS.photos
  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">
          Album ảnh ({photos.length}/{LIMITS.photos})
        </h2>
        <button type="button" className="btn-primary !px-3 !py-1.5" disabled={busy || full} onClick={() => file.current?.click()}>
          {busy ? 'Đang tải…' : '+ Thêm ảnh'}
        </button>
      </div>
      <Alert kind="info">
        Tối đa {LIMITS.photos} ảnh. Ảnh được tự nén, mỗi ảnh ≤ {LIMITS.imageKB} KB (lưu trực tiếp, không cần Cloud Storage). Có thể chọn nhiều ảnh một lúc hoặc dán link ảnh.
      </Alert>
      <div className="flex gap-1">
        <input className="field !py-1.5 text-sm" placeholder="Dán link ảnh https://…" value={url} onChange={(e) => setUrl(e.target.value)} disabled={full} />
        <button
          type="button"
          className="btn-ghost !px-3 !py-1.5"
          disabled={busy || full}
          onClick={() => {
            if (!isImageUrl(url)) return setMsg({ kind: 'error', text: 'Link ảnh phải bắt đầu bằng https://' })
            add([url.trim()])
            setUrl('')
          }}
        >
          Thêm
        </button>
      </div>
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      {photos.length === 0 ? (
        <p className="py-6 text-center text-sm text-stone-500">Chưa có ảnh nào.</p>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {photos.map((p) => (
            <div key={p.id} className="group relative aspect-square overflow-hidden rounded-lg bg-stone-100">
              <img src={p.src} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                className="absolute right-1 top-1 rounded-full bg-black/60 px-2 py-0.5 text-xs font-semibold text-white"
                onClick={() => remove(p.id)}
                disabled={busy}
                aria-label="Xóa ảnh"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
      <input ref={file} type="file" accept="image/*" multiple className="hidden" onChange={(e) => add(Array.from(e.target.files || []))} />
    </div>
  )
}
