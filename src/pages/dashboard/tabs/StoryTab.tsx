import { useEffect, useState } from 'react'
import { Alert, Spinner } from '../../../components/ui'
import { errMsg } from '../../../lib/errors'
import { ImageInput } from '../../../components/ImageInput'
import { deleteMoment, freeSlot, listMoments, saveMoment } from '../../../lib/db'
import { IMAGE_LIMITS } from '../../../lib/image'
import { LIMITS, type Moment } from '../../../lib/types'
import type { TabProps } from '../Editor'

const blank = (id: string): Moment => ({ id, date: '', title: '', desc: '', image: '' })

export function StoryTab({ card }: TabProps) {
  const [list, setList] = useState<Moment[] | null>(null)
  const [edit, setEdit] = useState<Moment | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const reload = () => listMoments(card.id).then(setList)
  useEffect(() => {
    listMoments(card.id)
      .then(setList)
      .catch((e) => setErr(errMsg(e)))
  }, [card.id])

  const save = async () => {
    if (!edit) return
    if (!edit.title.trim()) return setErr('Vui lòng nhập tiêu đề mốc.')
    setBusy(true)
    setErr('')
    try {
      await saveMoment(card.id, { ...edit, title: edit.title.trim(), desc: edit.desc.trim() })
      setEdit(null)
      await reload()
    } catch (e) {
      setErr(errMsg(e))
    } finally {
      setBusy(false)
    }
  }

  const remove = async (id: string) => {
    if (!confirm('Xóa mốc này?')) return
    try {
      await deleteMoment(card.id, id)
      await reload()
    } catch (e) {
      setErr(errMsg(e))
    }
  }

  if (!list) return <Spinner full />
  const nextId = freeSlot('m', list.map((m) => m.id), LIMITS.moments)
  return (
    <div className="space-y-3">
      <div className="card">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">
            Dòng thời gian ({list.length}/{LIMITS.moments})
          </h2>
          <button type="button" className="btn-primary !px-3 !py-1.5" disabled={!nextId || !!edit} onClick={() => nextId && setEdit(blank(nextId))}>
            + Thêm mốc
          </button>
        </div>
        <p className="hint">Các mốc đáng nhớ (gặp gỡ, tỏ tình, cầu hôn…) hiện dạng dòng thời gian trên thiệp.</p>
        {err && (
          <div className="mt-2">
            <Alert kind="error">{err}</Alert>
          </div>
        )}
      </div>
      {edit && (
        <div className="card space-y-3 border-pink-300">
          <div className="grid grid-cols-[9rem_1fr] gap-2">
            <label>
              <span className="label">Ngày</span>
              <input type="date" className="field !px-2" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} />
            </label>
            <label>
              <span className="label">Tiêu đề *</span>
              <input className="field" maxLength={100} value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} placeholder="Lần đầu gặp gỡ" />
            </label>
          </div>
          <label className="block">
            <span className="label">Mô tả</span>
            <textarea className="field min-h-20" maxLength={500} value={edit.desc} onChange={(e) => setEdit({ ...edit, desc: e.target.value })} />
          </label>
          <ImageInput label="Ảnh" value={edit.image} onChange={(image) => setEdit({ ...edit, image })} kind={IMAGE_LIMITS.moment} />
          <div className="flex gap-2">
            <button type="button" className="btn-primary flex-1" disabled={busy} onClick={save}>
              {busy ? 'Đang lưu…' : 'Lưu mốc'}
            </button>
            <button type="button" className="btn-ghost" onClick={() => setEdit(null)}>
              Hủy
            </button>
          </div>
        </div>
      )}
      {list.map((m) => (
        <div key={m.id} className="card flex gap-3">
          {m.image && <img src={m.image} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />}
          <div className="min-w-0 flex-1">
            <p className="text-xs text-stone-500">{m.date ? m.date.split('-').reverse().join('/') : 'Chưa có ngày'}</p>
            <p className="font-semibold">{m.title}</p>
            <p className="line-clamp-2 text-sm text-stone-600">{m.desc}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-1">
            <button type="button" className="text-sm font-semibold text-pink-700" onClick={() => setEdit(m)}>
              Sửa
            </button>
            <button type="button" className="text-sm text-rose-600" onClick={() => remove(m.id)}>
              Xóa
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
