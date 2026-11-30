import { useEffect, useState } from 'react'
import { Alert } from '../../../components/ui'
import { errMsg } from '../../../lib/errors'
import { deleteGift, freeSlot, saveGift, subscribeGifts, updateCard } from '../../../lib/db'
import { BANKS } from '../../../lib/banks'
import { LIMITS, type BankInfo, type Gift } from '../../../lib/types'
import type { TabProps } from '../Editor'
import { VipLock } from '../../../components/PlanBits'
import { useSave } from './useSave'

const money = (n: number) => (n ? `${n.toLocaleString('vi-VN')} đ` : '')

export function GiftsTab({ card, features: f }: TabProps) {
  const [bank, setBank] = useState<BankInfo>(card.bank)
  const { busy, msg, setMsg, run } = useSave()
  const [gifts, setGifts] = useState<Gift[]>([])
  const [g, setG] = useState({ name: '', link: '', price: '' })
  const [gErr, setGErr] = useState('')

  useEffect(() => subscribeGifts(card.id, setGifts), [card.id])

  const saveBank = () => {
    const accountNo = bank.accountNo.replace(/\s/g, '')
    if ((bank.bin || accountNo || bank.accountName) && (!bank.bin || !/^\d{4,19}$/.test(accountNo) || !bank.accountName.trim()))
      return setMsg({ kind: 'error', text: 'Nhập đủ ngân hàng, số tài khoản (chỉ chữ số) và tên chủ tài khoản – hoặc để trống cả 3 để ẩn mục mừng online.' })
    run(() => updateCard(card.id, { bank: { bin: bank.bin, accountNo, accountName: bank.accountName.trim().toUpperCase() } }))
  }

  const addGift = async () => {
    const id = freeSlot('g', gifts.map((x) => x.id), LIMITS.gifts)
    if (!id) return setGErr(`Tối đa ${LIMITS.gifts} món quà.`)
    if (!g.name.trim()) return setGErr('Vui lòng nhập tên món quà.')
    if (g.link && !/^https:\/\//.test(g.link)) return setGErr('Link mua phải bắt đầu bằng https://')
    setGErr('')
    try {
      await saveGift(card.id, { id, name: g.name.trim(), link: g.link.trim(), price: Math.max(0, Math.round(Number(g.price.replace(/\D/g, '')) || 0)), claimed: false, claimedBy: '' })
      setG({ name: '', link: '', price: '' })
    } catch (e) {
      setGErr(errMsg(e))
    }
  }

  return (
    <div className="space-y-4">
      <section className="card space-y-3">
        {!f.bank && <VipLock />}
        <fieldset disabled={!f.bank} className="contents">
        <div>
          <h2 className="font-semibold">Mừng online (VietQR)</h2>
          <p className="hint">Trang thiệp sẽ hiện mã VietQR quét bằng mọi app ngân hàng + nút sao chép số tài khoản.</p>
        </div>
        <label className="block">
          <span className="label">Ngân hàng</span>
          <select className="field" value={bank.bin} onChange={(e) => setBank({ ...bank, bin: e.target.value })}>
            <option value="">— Chọn ngân hàng —</option>
            {BANKS.map((b) => (
              <option key={b.bin} value={b.bin}>
                {b.short} – {b.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Số tài khoản</span>
          <input className="field" inputMode="numeric" maxLength={25} value={bank.accountNo} onChange={(e) => setBank({ ...bank, accountNo: e.target.value })} />
        </label>
        <label className="block">
          <span className="label">Tên chủ tài khoản</span>
          <input className="field uppercase" maxLength={60} value={bank.accountName} onChange={(e) => setBank({ ...bank, accountName: e.target.value })} placeholder="NGUYEN VAN A" />
        </label>
        {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
        <button type="button" className="btn-primary w-full" disabled={busy} onClick={saveBank}>
          {busy ? 'Đang lưu…' : 'Lưu tài khoản mừng'}
        </button>
      </fieldset>
      </section>

      <section className="card space-y-3">
        {!f.gifts && <VipLock />}
        <fieldset disabled={!f.gifts} className="contents">
        <div>
          <h2 className="font-semibold">
            Quà mong muốn ({gifts.length}/{LIMITS.gifts})
          </h2>
          <p className="hint">Khách bấm “Tặng món này” để đánh dấu, tránh tặng trùng.</p>
        </div>
        <div className="space-y-2 rounded-lg bg-stone-50 p-3">
          <input className="field" placeholder="Tên món quà *" maxLength={100} value={g.name} onChange={(e) => setG({ ...g, name: e.target.value })} />
          <input className="field" placeholder="Link mua https://… (không bắt buộc)" maxLength={500} value={g.link} onChange={(e) => setG({ ...g, link: e.target.value })} />
          <div className="flex gap-2">
            <input className="field" placeholder="Giá (đ)" inputMode="numeric" value={g.price} onChange={(e) => setG({ ...g, price: e.target.value })} />
            <button type="button" className="btn-primary shrink-0" onClick={addGift}>
              + Thêm quà
            </button>
          </div>
          {gErr && <Alert kind="error">{gErr}</Alert>}
        </div>
        <ul className="divide-y divide-stone-100">
          {gifts.map((x) => (
            <li key={x.id} className="flex items-center gap-2 py-2">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{x.name}</p>
                <p className="text-xs text-stone-500">
                  {money(x.price)} {x.claimed ? <b className="text-emerald-700">· 🎁 {x.claimedBy || 'Đã có người'} tặng</b> : '· Chưa có người tặng'}
                </p>
              </div>
              {x.claimed && (
                <button type="button" className="text-xs font-semibold text-stone-600" onClick={() => saveGift(card.id, { ...x, claimed: false, claimedBy: '' })}>
                  Bỏ đánh dấu
                </button>
              )}
              <button type="button" className="text-xs text-rose-600" onClick={() => confirm('Xóa món quà này?') && deleteGift(card.id, x.id)}>
                Xóa
              </button>
            </li>
          ))}
        </ul>
      </fieldset>
      </section>
    </div>
  )
}
