import type { Effect } from '../templates'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  rot: number
  vr: number
  color: string
  shape: number
}

/** Hiệu ứng mở thiệp vẽ bằng canvas: pháo giấy, cánh hoa, tim, lấp lánh, bóng bay. Tự dừng sau vài giây. */
export function runEffect(canvas: HTMLCanvasElement, kind: Effect, colors: string[], durationMs = 6000): () => void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return () => {}
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return () => {}
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const resize = () => {
    canvas.width = canvas.clientWidth * dpr
    canvas.height = canvas.clientHeight * dpr
  }
  resize()
  window.addEventListener('resize', resize)
  const W = () => canvas.width / dpr
  const H = () => canvas.height / dpr
  const count = kind === 'confetti' ? 140 : kind === 'balloons' ? 18 : 60
  const rand = (a: number, b: number) => a + Math.random() * (b - a)
  const make = (initial: boolean): Particle => {
    const up = kind === 'balloons'
    return {
      x: rand(0, W()),
      y: up ? H() + rand(0, initial ? H() : 60) : initial ? rand(-H(), 0) : -20,
      vx: rand(-0.6, 0.6),
      vy: up ? rand(-1.6, -0.8) : kind === 'confetti' ? rand(2, 4.5) : rand(0.7, 1.8),
      r: kind === 'balloons' ? rand(14, 22) : kind === 'confetti' ? rand(4, 8) : rand(6, 12),
      rot: rand(0, Math.PI * 2),
      vr: rand(-0.08, 0.08),
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: Math.floor(Math.random() * 3),
    }
  }
  const ps = Array.from({ length: count }, () => make(true))
  const start = performance.now()
  let raf = 0
  let stopped = false

  const drawHeart = (r: number) => {
    ctx.beginPath()
    ctx.moveTo(0, r * 0.3)
    ctx.bezierCurveTo(0, 0, -r, 0, -r, r * 0.3)
    ctx.bezierCurveTo(-r, r * 0.8, 0, r, 0, r * 1.3)
    ctx.bezierCurveTo(0, r, r, r * 0.8, r, r * 0.3)
    ctx.bezierCurveTo(r, 0, 0, 0, 0, r * 0.3)
    ctx.fill()
  }

  const frame = (now: number) => {
    if (stopped) return
    const elapsed = now - start
    const fade = elapsed > durationMs - 1200 ? Math.max(0, (durationMs - elapsed) / 1200) : 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, W(), H())
    ctx.globalAlpha = fade
    for (const p of ps) {
      p.x += p.vx + (kind === 'petals' || kind === 'hearts' ? Math.sin((now / 600) + p.r) * 0.6 : 0)
      p.y += p.vy
      p.rot += p.vr
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(kind === 'balloons' ? Math.sin(now / 500 + p.r) * 0.15 : p.rot)
      ctx.fillStyle = p.color
      if (kind === 'confetti') {
        if (p.shape === 0) ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2)
        else if (p.shape === 1) {
          ctx.beginPath()
          ctx.arc(0, 0, p.r / 2.5, 0, Math.PI * 2)
          ctx.fill()
        } else ctx.fillRect(-p.r / 6, -p.r / 2, p.r / 3, p.r)
      } else if (kind === 'petals') {
        ctx.beginPath()
        ctx.ellipse(0, 0, p.r, p.r / 2, 0, 0, Math.PI * 2)
        ctx.globalAlpha = fade * 0.85
        ctx.fill()
      } else if (kind === 'hearts') {
        drawHeart(p.r / 1.3)
      } else if (kind === 'sparkles') {
        const s = p.r * (0.6 + 0.4 * Math.sin(now / 200 + p.r))
        ctx.beginPath()
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4
          const rr = i % 2 === 0 ? s : s / 3.5
          ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr)
        }
        ctx.closePath()
        ctx.fill()
      } else {
        ctx.beginPath()
        ctx.ellipse(0, 0, p.r * 0.8, p.r, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = 'rgba(0,0,0,.25)'
        ctx.beginPath()
        ctx.moveTo(0, p.r)
        ctx.quadraticCurveTo(4, p.r + 14, 0, p.r + 28)
        ctx.stroke()
      }
      ctx.restore()
      const out = kind === 'balloons' ? p.y < -60 : p.y > H() + 20
      if (out && elapsed < durationMs - 1500) Object.assign(p, make(false))
    }
    if (elapsed < durationMs) raf = requestAnimationFrame(frame)
    else ctx.clearRect(0, 0, W(), H())
  }
  raf = requestAnimationFrame(frame)
  return () => {
    stopped = true
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
  }
}
