import { useEffect, useState } from 'react'
import { eventDate, remaining } from '../lib/time'

function Unit({ value, label, min = 2 }: { value: number; label: string; min?: number }) {
  const digits = String(value).padStart(min, '0').split('')
  return (
    <div className="tc-flip-unit">
      <div className="tc-flip-digits">
        {digits.map((d, i) => (
          <span key={`${digits.length - i}-${d}`} className="tc-flip-digit">
            {d}
          </span>
        ))}
      </div>
      <div className="tc-flip-label">{label}</div>
    </div>
  )
}

/** Đồng hồ đếm ngược lớn, mỗi chữ số lật khi đổi giá trị. */
export function FlipClock({ eventAt }: { eventAt: string }) {
  const target = eventDate(eventAt)
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(t)
  }, [])
  if (!target) return null
  const r = remaining(target, now)
  if (r.past)
    return (
      <p className="tc-head text-center text-2xl" data-testid="flip-clock">
        Sự kiện đã diễn ra – cảm ơn bạn đã đồng hành! ♥
      </p>
    )
  return (
    <div className="tc-flip" data-testid="flip-clock" role="timer" aria-label={`Còn ${r.days} ngày ${r.hours} giờ ${r.minutes} phút ${r.seconds} giây`}>
      <Unit value={r.days} label="Ngày" />
      <Unit value={r.hours} label="Giờ" />
      <Unit value={r.minutes} label="Phút" />
      <Unit value={r.seconds} label="Giây" />
    </div>
  )
}
