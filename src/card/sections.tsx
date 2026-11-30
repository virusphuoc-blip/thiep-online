import './card.css'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import type { Card, Gift, Moment, Photo, Wish } from '../lib/types'
import type { RsvpInput } from '../lib/db'
import { eventDate, formatEvent, googleCalendarUrl, remaining } from '../lib/time'
import { directionsUrl } from '../lib/maps'
import { checkinPayload, downloadDataUrl, qrDataUrl } from '../lib/qr'
import { buildVietQRPayload } from '../lib/vietqr'
import { BANKS } from '../lib/banks'
import { copyText } from '../lib/clipboard'
import { cardUrl } from '../lib/env'

export function Section({ id, title, sub, children }: { id?: string; title: string; sub?: string; children: ReactNode }) {
  return (
    <section id={id} className="tc-sec">
      <h2>{title}</h2>
      {sub && <p className="tc-muted mb-3 text-sm">{sub}</p>}
      {children}
    </section>
  )
}

function useToast(): [string, (m: string) => void] {
  const [msg, setMsg] = useState('')
  useEffect(() => {
    if (!msg) return
    const t = window.setTimeout(() => setMsg(''), 2200)
    return () => window.clearTimeout(t)
  }, [msg])
  return [msg, setMsg]
}

function Toast({ msg }: { msg: string }) {
  if (!msg) return null
  return (
    <div role="status" className="fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-black/80 px-4 py-2 text-sm text-white shadow-lg">
      {msg}
    </div>
  )
}

export function Countdown({ eventAt }: { eventAt: string }) {
  const target = eventDate(eventAt)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(t)
  }, [])
  if (!target) return null
  const r = remaining(target, now)
  if (r.past) return <p className="tc-head text-2xl">Sự kiện đã diễn ra – cảm ơn bạn đã đồng hành! ♥</p>
  const items: [number, string][] = [
    [r.days, 'Ngày'],
    [r.hours, 'Giờ'],
    [r.minutes, 'Phút'],
    [r.seconds, 'Giây'],
  ]
  return (
    <div className="flex justify-center gap-2" aria-label="Đếm ngược">
      {items.map(([v, l]) => (
        <div key={l} className="tc-count text-center">
          <div className="text-2xl font-bold tabular-nums">{String(v).padStart(2, '0')}</div>
          <div className="text-[11px] font-semibold uppercase tracking-wider opacity-85">{l}</div>
        </div>
      ))}
    </div>
  )
}

export function EventInfo({ card, title, directions = true, calendar = true }: { card: Card; title: string; directions?: boolean; calendar?: boolean }) {
  const dir = directions ? directionsUrl(card.mapUrl, card.venueName, card.venueAddress) : ''
  const cal = !calendar ? '' : googleCalendarUrl({
    title,
    eventAt: card.eventAt,
    location: [card.venueName, card.venueAddress].filter(Boolean).join(', '),
    details: `${card.message}\n\nThiệp mời: ${cardUrl(card.slug)}`,
  })
  return (
    <div className="space-y-3">
      <p className="text-lg font-semibold">{formatEvent(card.eventAt)}</p>
      {card.venueName && <p className="tc-head text-2xl">{card.venueName}</p>}
      {card.venueAddress && <p className="tc-muted text-sm">{card.venueAddress}</p>}
      <div className="flex flex-wrap justify-center gap-2 pt-2">
        {dir && (
          <a className="tc-btn" href={dir} target="_blank" rel="noopener noreferrer">
            📍 Chỉ đường
          </a>
        )}
        {cal && (
          <a className="tc-btn-o" href={cal} target="_blank" rel="noopener noreferrer">
            📅 Thêm vào Google Calendar
          </a>
        )}
        {card.liveUrl && (
          <a className="tc-btn-o" href={card.liveUrl} target="_blank" rel="noopener noreferrer">
            🔴 Xem trực tiếp
          </a>
        )}
      </div>
    </div>
  )
}

export function Timeline({ moments }: { moments: Moment[] }) {
  return (
    <div className="tc-timeline mt-4 space-y-6">
      {moments.map((m) => (
        <div key={m.id} className="relative">
          <span className="tc-dot" />
          <div className="tc-muted text-xs font-bold uppercase tracking-widest">{m.date.split('-').reverse().join('/')}</div>
          <div className="tc-head mt-0.5 text-xl font-bold">{m.title}</div>
          {m.desc && <p className="mt-1 text-sm leading-relaxed">{m.desc}</p>}
          {m.image && <img src={m.image} alt={m.title} className="mt-2 max-h-64 w-full rounded-lg object-cover" loading="lazy" />}
        </div>
      ))}
    </div>
  )
}

export function Album({ photos }: { photos: Photo[] }) {
  const [open, setOpen] = useState<number | null>(null)
  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? i : (i + 1) % photos.length))
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? i : (i - 1 + photos.length) % photos.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, photos.length])
  return (
    <>
      <div className="grid grid-cols-3 gap-1.5">
        {photos.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setOpen(i)}
            className={`overflow-hidden rounded-md ${i === 0 && photos.length > 4 ? 'col-span-2 row-span-2' : ''}`}
            aria-label={`Xem ảnh ${i + 1}`}
          >
            <img src={p.src} alt={`Ảnh ${i + 1}`} className="aspect-square h-full w-full object-cover transition hover:scale-105" loading="lazy" />
          </button>
        ))}
      </div>
      {open !== null && photos[open] && (
        <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/90 p-3" role="dialog" aria-label="Xem ảnh lớn" onClick={() => setOpen(null)}>
          <img src={photos[open].src} alt={`Ảnh ${open + 1}`} className="max-h-[80vh] max-w-full rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
          <div className="mt-4 flex items-center gap-4 text-white" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="rounded-full bg-white/15 px-4 py-2" onClick={() => setOpen((open - 1 + photos.length) % photos.length)}>
              ‹ Trước
            </button>
            <span className="text-sm">
              {open + 1}/{photos.length}
            </span>
            <button type="button" className="rounded-full bg-white/15 px-4 py-2" onClick={() => setOpen((open + 1) % photos.length)}>
              Sau ›
            </button>
          </div>
          <button type="button" className="absolute right-3 top-3 rounded-full bg-white/15 px-3 py-1.5 text-white" onClick={() => setOpen(null)}>
            ✕ Đóng
          </button>
        </div>
      )}
    </>
  )
}

function QrImage({ text, filename, label, dark }: { text: string; filename: string; label: string; dark: string }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    let alive = true
    qrDataUrl(text, { size: 720, dark }).then((d) => alive && setSrc(d)).catch(() => setSrc(''))
    return () => {
      alive = false
    }
  }, [text, dark])
  return (
    <div className="tc-chip p-3">
      <div className="text-sm font-bold">{label}</div>
      {src ? <img src={src} alt={label} className="mx-auto mt-2 w-40 rounded bg-white" /> : <div className="mx-auto mt-2 h-40 w-40" />}
      <button type="button" className="tc-btn-o mt-2 !px-3 !py-1.5 !text-xs" disabled={!src} onClick={() => downloadDataUrl(src, filename)}>
        ⬇ Tải PNG
      </button>
    </div>
  )
}

export function QrCodes({ card, primary }: { card: Card; primary: string }) {
  const dir = directionsUrl(card.mapUrl, card.venueName, card.venueAddress)
  const dark = /^#[0-9a-f]{6}$/i.test(primary) && parseInt(primary.slice(1), 16) < 0xaaaaaa ? primary : '#111111'
  return (
    <div className="grid grid-cols-2 gap-3">
      <QrImage text={cardUrl(card.slug)} filename={`qr-thiep-${card.slug}.png`} label="Mã QR thiệp" dark={dark} />
      {dir ? (
        <QrImage text={dir} filename={`qr-dia-diem-${card.slug}.png`} label="Mã QR địa điểm" dark={dark} />
      ) : (
        <div className="tc-chip tc-muted flex items-center justify-center p-3 text-sm">Chưa có địa điểm</div>
      )}
    </div>
  )
}

export function BankGift({ card }: { card: Card }) {
  const [toast, setToast] = useToast()
  const [qr, setQr] = useState('')
  const bank = BANKS.find((b) => b.bin === card.bank.bin)
  const payload = card.bank.bin && card.bank.accountNo ? buildVietQRPayload(card.bank.bin, card.bank.accountNo, undefined, 'Mung cuoi') : ''
  useEffect(() => {
    if (!payload) return
    let alive = true
    qrDataUrl(payload, { size: 600 }).then((d) => alive && setQr(d))
    return () => {
      alive = false
    }
  }, [payload])
  if (!payload) return null
  return (
    <div>
      <div className="mx-auto w-56 rounded-xl bg-white p-3 shadow">
        {qr && <img src={qr} alt="Mã VietQR chuyển khoản" className="w-full" />}
        <div className="mt-1 text-center text-[11px] font-bold tracking-wider text-[#0a5aa8]">VietQR · NAPAS 247</div>
      </div>
      <div className="mt-3 space-y-0.5 text-sm">
        <div className="font-semibold">{bank?.short || 'Ngân hàng'}</div>
        <div className="text-lg font-bold tracking-wider">{card.bank.accountNo}</div>
        <div className="tc-muted uppercase">{card.bank.accountName}</div>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          className="tc-btn"
          onClick={async () => setToast((await copyText(card.bank.accountNo)) ? 'Đã sao chép số tài khoản' : 'Không sao chép được')}
        >
          📋 Sao chép STK
        </button>
        {qr && (
          <button type="button" className="tc-btn-o" onClick={() => downloadDataUrl(qr, `vietqr-${card.slug}.png`)}>
            ⬇ Tải mã QR
          </button>
        )}
      </div>
      <p className="tc-muted mt-2 text-xs">Mở ứng dụng ngân hàng bất kỳ và quét mã để chuyển khoản.</p>
      <Toast msg={toast} />
    </div>
  )
}

const LS_KEY = (cardId: string) => `thiep-rsvp-${cardId}`

interface SavedRsvp {
  id: string
  name: string
  attending: boolean
}

function CheckinQr({ cardId, rsvp }: { cardId: string; rsvp: SavedRsvp }) {
  const [src, setSrc] = useState('')
  useEffect(() => {
    qrDataUrl(checkinPayload(cardId, rsvp.id), { size: 600 }).then(setSrc)
  }, [cardId, rsvp.id])
  return (
    <div className="tc-chip mx-auto mt-3 max-w-xs p-3">
      <div className="text-sm font-bold">Mã QR check-in của {rsvp.name}</div>
      <p className="tc-muted text-xs">Đưa mã này cho chủ tiệc quét khi đến dự tiệc.</p>
      {src && <img src={src} alt="Mã QR check-in" className="mx-auto mt-2 w-44 rounded bg-white" data-testid="checkin-qr" />}
      {src && (
        <button type="button" className="tc-btn-o mt-2 !px-3 !py-1.5 !text-xs" onClick={() => downloadDataUrl(src, `checkin-${rsvp.id}.png`)}>
          ⬇ Lưu mã QR
        </button>
      )}
    </div>
  )
}

export function RsvpBlock({ card, onSubmit, checkin = true, guestbook = true }: { card: Card; onSubmit: (r: RsvpInput) => Promise<string>; checkin?: boolean; guestbook?: boolean }) {
  const [saved, setSaved] = useState<SavedRsvp | null>(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_KEY(card.id)) || 'null')
    } catch {
      return null
    }
  })
  const [name, setName] = useState('')
  const [guests, setGuests] = useState(0)
  const [attending, setAttending] = useState(true)
  const [wish, setWish] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return setErr('Vui lòng nhập tên của bạn.')
    setBusy(true)
    setErr('')
    try {
      const id = await onSubmit({ name: name.trim().slice(0, 60), guests: attending ? guests : 0, attending, wish: guestbook ? wish.trim().slice(0, 500) : '' })
      const s = { id, name: name.trim(), attending }
      setSaved(s)
      try {
        localStorage.setItem(LS_KEY(card.id), JSON.stringify(s))
      } catch {
        /* bỏ qua */
      }
    } catch {
      setErr('Gửi chưa được, vui lòng thử lại.')
    } finally {
      setBusy(false)
    }
  }

  if (saved) {
    return (
      <div>
        <p className="text-lg font-semibold">Cảm ơn {saved.name}! 💌</p>
        <p className="tc-muted text-sm">{saved.attending ? 'Chúng tôi rất mong được gặp bạn.' : 'Rất tiếc vì bạn không đến được, cảm ơn lời chúc của bạn.'}</p>
        {saved.attending && checkin && <CheckinQr cardId={card.id} rsvp={saved} />}
        <button
          type="button"
          className="tc-muted mt-3 text-xs underline"
          onClick={() => {
            localStorage.removeItem(LS_KEY(card.id))
            setSaved(null)
          }}
        >
          Gửi xác nhận cho người khác
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-left">
      <input className="tc-field" placeholder="Tên của bạn *" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-label="Tên của bạn" />
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={attending ? 'tc-btn' : 'tc-btn-o'} onClick={() => setAttending(true)} aria-pressed={attending}>
          ✓ Sẽ tham dự
        </button>
        <button type="button" className={!attending ? 'tc-btn' : 'tc-btn-o'} onClick={() => setAttending(false)} aria-pressed={!attending}>
          Không tham dự
        </button>
      </div>
      {attending && (
        <label className="flex items-center justify-between gap-3 text-sm">
          <span>Số người đi cùng</span>
          <select className="tc-field !w-28" value={guests} onChange={(e) => setGuests(Number(e.target.value))} aria-label="Số người đi cùng">
            {Array.from({ length: 11 }, (_, i) => (
              <option key={i} value={i}>
                {i === 0 ? 'Đi một mình' : `+${i} người`}
              </option>
            ))}
          </select>
        </label>
      )}
      {guestbook && (
        <textarea className="tc-field min-h-24" placeholder="Lời chúc của bạn (hiện trong sổ lưu bút)" value={wish} onChange={(e) => setWish(e.target.value)} maxLength={500} aria-label="Lời chúc" />
      )}
      {err && <p className="text-sm font-semibold text-red-500">{err}</p>}
      <button type="submit" className="tc-btn w-full" disabled={busy}>
        {busy ? 'Đang gửi…' : 'Gửi xác nhận'}
      </button>
    </form>
  )
}

export function Guestbook({ wishes }: { wishes: Wish[] }) {
  if (!wishes.length) return <p className="tc-muted text-sm">Hãy là người đầu tiên gửi lời chúc qua mục xác nhận tham dự.</p>
  return (
    <div className="max-h-96 space-y-2 overflow-y-auto text-left">
      {wishes.map((w) => (
        <div key={w.id} className="tc-chip p-3">
          <div className="text-sm font-bold" style={{ color: 'var(--c-primary)' }}>
            {w.name}
          </div>
          <p className="mt-0.5 whitespace-pre-line text-sm">{w.text}</p>
        </div>
      ))}
    </div>
  )
}

const money = (n: number) => (n > 0 ? `${n.toLocaleString('vi-VN')} đ` : '')

export function GiftList({ gifts, onClaim }: { gifts: Gift[]; onClaim: (id: string, name: string) => Promise<void> }) {
  const [claiming, setClaiming] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [toast, setToast] = useToast()
  return (
    <div className="space-y-2 text-left">
      {gifts.map((g) => (
        <div key={g.id} className="tc-chip p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className={`font-semibold ${g.claimed ? 'line-through opacity-60' : ''}`}>{g.name}</div>
              <div className="tc-muted text-xs">
                {money(g.price)}
                {g.link && (
                  <>
                    {g.price > 0 && ' · '}
                    <a href={g.link} target="_blank" rel="noopener noreferrer" className="underline">
                      Link mua
                    </a>
                  </>
                )}
              </div>
            </div>
            {g.claimed ? (
              <span className="shrink-0 rounded-full px-2 py-1 text-xs font-semibold" style={{ background: 'var(--c-border)' }}>
                🎁 Đã có người tặng
              </span>
            ) : (
              <button type="button" className="tc-btn shrink-0 !px-3 !py-1.5 !text-xs" onClick={() => setClaiming(g.id)}>
                Tặng món này
              </button>
            )}
          </div>
          {claiming === g.id && !g.claimed && (
            <div className="mt-2 flex gap-2">
              <input className="tc-field" placeholder="Tên bạn (tuỳ chọn)" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-label="Tên người tặng" />
              <button
                type="button"
                className="tc-btn shrink-0"
                disabled={busy}
                onClick={async () => {
                  setBusy(true)
                  try {
                    await onClaim(g.id, name.trim() || 'Một người bạn')
                    setToast('Cảm ơn bạn! Món quà đã được đánh dấu.')
                    setClaiming(null)
                  } catch {
                    setToast('Món này vừa có người chọn, hãy chọn món khác nhé.')
                  } finally {
                    setBusy(false)
                  }
                }}
              >
                Xác nhận
              </button>
            </div>
          )}
        </div>
      ))}
      <Toast msg={toast} />
    </div>
  )
}

export function SongRequest({ onSubmit }: { onSubmit: (song: string, name: string) => Promise<void> }) {
  const [song, setSong] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(0)
  const [err, setErr] = useState('')
  return (
    <form
      className="space-y-2 text-left"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!song.trim()) return setErr('Nhập tên bài hát bạn muốn nghe.')
        setBusy(true)
        setErr('')
        try {
          await onSubmit(song.trim().slice(0, 120), name.trim().slice(0, 60))
          setSong('')
          setDone((n) => n + 1)
        } catch {
          setErr('Gửi chưa được, vui lòng thử lại.')
        } finally {
          setBusy(false)
        }
      }}
    >
      <input className="tc-field" placeholder="Tên bài hát – ca sĩ *" value={song} onChange={(e) => setSong(e.target.value)} maxLength={120} aria-label="Tên bài hát" />
      <input className="tc-field" placeholder="Tên bạn (tuỳ chọn)" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-label="Tên người yêu cầu" />
      {err && <p className="text-sm font-semibold text-red-500">{err}</p>}
      {done > 0 && <p className="text-sm font-semibold">🎶 Đã gửi yêu cầu! Bạn có thể gửi thêm bài khác.</p>}
      <button className="tc-btn w-full" disabled={busy}>
        {busy ? 'Đang gửi…' : 'Gửi yêu cầu bài hát'}
      </button>
    </form>
  )
}

export function ShareBar({ url, title }: { url: string; title: string }) {
  const [toast, setToast] = useToast()
  const enc = encodeURIComponent(url)
  const copy = async (msg = 'Đã sao chép link thiệp') => setToast((await copyText(url)) ? msg : 'Không sao chép được')
  const shareSheet = async (fallback: () => void) => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: title, url })
        return
      } catch {
        /* người dùng huỷ */
      }
    }
    fallback()
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        className="tc-btn !bg-[#0068ff] !text-white"
        onClick={() =>
          shareSheet(async () => {
            await copy('Đã sao chép link – dán vào Zalo để gửi')
            window.open('https://chat.zalo.me/', '_blank', 'noopener')
          })
        }
      >
        Zalo
      </button>
      <a className="tc-btn !bg-[#1877f2] !text-white" href={`https://www.facebook.com/sharer/sharer.php?u=${enc}`} target="_blank" rel="noopener noreferrer">
        Facebook
      </a>
      <button
        type="button"
        className="tc-btn !bg-[#a033ff] !text-white"
        onClick={() => {
          if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) window.location.href = `fb-messenger://share/?link=${enc}`
          else {
            void copy('Đã sao chép link – dán vào Messenger để gửi')
            window.open('https://www.messenger.com/', '_blank', 'noopener')
          }
        }}
      >
        Messenger
      </button>
      <button type="button" className="tc-btn-o" onClick={() => copy()}>
        🔗 Sao chép link
      </button>
      <Toast msg={toast} />
    </div>
  )
}

