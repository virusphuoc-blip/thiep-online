import { useEffect, useState } from 'react'
import { Alert } from '../../../components/ui'
import { errMsg } from '../../../lib/errors'
import { deleteSong, deleteWish, subscribeSongs, subscribeWishes } from '../../../lib/db'
import type { SongReq, Wish } from '../../../lib/types'
import type { TabProps } from '../Editor'
import { VipLock } from '../../../components/PlanBits'

export function WishesTab({ card, features: f }: TabProps) {
  const [wishes, setWishes] = useState<Wish[]>([])
  const [songs, setSongs] = useState<SongReq[]>([])
  const [err, setErr] = useState('')
  useEffect(() => subscribeWishes(card.id, setWishes), [card.id])
  useEffect(() => subscribeSongs(card.id, setSongs, (e) => setErr(errMsg(e))), [card.id])
  return (
    <div className="space-y-4">
      {err && <Alert kind="error">{err}</Alert>}
      <section className="card">
        {!f.songs && <VipLock />}
        <fieldset disabled={!f.songs} className="contents">
        <h2 className="font-semibold">🎶 Yêu cầu bài hát ({songs.length})</h2>
        {songs.length === 0 ? (
          <p className="py-4 text-center text-sm text-stone-500">Chưa có yêu cầu nào.</p>
        ) : (
          <ol className="mt-2 divide-y divide-stone-100">
            {songs.map((s, i) => (
              <li key={s.id} className="flex items-center gap-2 py-2">
                <span className="w-6 text-xs text-stone-400">{songs.length - i}.</span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{s.song}</p>
                  {s.name && <p className="text-xs text-stone-500">Yêu cầu bởi {s.name}</p>}
                </div>
                <button type="button" className="text-xs text-rose-600" onClick={() => deleteSong(card.id, s.id)}>
                  Xóa
                </button>
              </li>
            ))}
          </ol>
        )}
      </fieldset>
      </section>
      <section className="card">
        {!f.guestbook && <VipLock />}
        <fieldset disabled={!f.guestbook} className="contents">
        <h2 className="font-semibold">💌 Sổ lưu bút ({wishes.length})</h2>
        <p className="hint">Lời chúc hiển thị công khai trên thiệp. Xóa lời chúc không phù hợp tại đây.</p>
        {wishes.length === 0 ? (
          <p className="py-4 text-center text-sm text-stone-500">Chưa có lời chúc nào.</p>
        ) : (
          <ul className="mt-2 divide-y divide-stone-100">
            {wishes.map((w) => (
              <li key={w.id} className="flex items-start gap-2 py-2">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{w.name}</p>
                  <p className="text-sm text-stone-700">{w.text}</p>
                </div>
                <button type="button" className="text-xs text-rose-600" onClick={() => confirm('Xóa lời chúc này?') && deleteWish(card.id, w.id)}>
                  Xóa
                </button>
              </li>
            ))}
          </ul>
        )}
      </fieldset>
      </section>
    </div>
  )
}
