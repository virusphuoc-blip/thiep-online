import type { Card } from '../lib/types'
import { eventParts } from '../lib/time'
import type { Template } from '../templates'
import { displayNames } from './names'


function Avatar({ src, className, alt }: { src: string; className: string; alt: string }) {
  if (!src) return null
  return <img src={src} alt={alt} className={`object-cover ${className}`} />
}

function DateRow({ eventAt }: { eventAt: string }) {
  const p = eventParts(eventAt)
  if (!p) return null
  return (
    <div className="mt-5 flex items-center justify-center gap-3 text-sm font-semibold uppercase tracking-[0.2em]">
      <span className="border-y py-1.5" style={{ borderColor: 'var(--c-accent)' }}>
        {p.weekday}
      </span>
      <span className="tc-head text-5xl font-bold tracking-normal">{p.day}</span>
      <span className="border-y py-1.5" style={{ borderColor: 'var(--c-accent)' }}>
        Th {p.month}/{p.year}
      </span>
    </div>
  )
}

function Names({ card, size = 'text-5xl' }: { card: Card; size?: string }) {
  const n = displayNames(card)
  if (!n.couple) return <h1 className={`tc-head ${size} font-bold break-words`}>{n.main}</h1>
  return (
    <h1 className={`tc-head ${size} font-bold break-words`}>
      <span className="block">{n.first}</span>
      <span className="my-1 block text-2xl opacity-80">&amp;</span>
      <span className="block">{n.second}</span>
    </h1>
  )
}

function Tagline({ card }: { card: Card }) {
  if (!card.tagline) return null
  return <p className="tc-muted text-xs font-semibold uppercase tracking-[0.35em]">{card.tagline}</p>
}

export function Hero({ card, t }: { card: Card; t: Template }) {
  const alt = displayNames(card).main
  const p = eventParts(card.eventAt)
  switch (t.layout) {
    case 'frame':
      return (
        <header className="px-5 pt-10 text-center">
          <div className="tc-frame mx-auto max-w-md px-5 py-8" style={{ borderRadius: 'var(--r)' }}>
            <div className="tc-head text-6xl" style={{ color: 'var(--c-accent)' }}>
              {t.ornament}
            </div>
            <div className="mt-3">
              <Tagline card={card} />
            </div>
            <Avatar src={card.avatar} alt={alt} className="mx-auto mt-5 h-44 w-44 rounded-md border-4" />
            <div className="mt-5">
              <Names card={card} />
            </div>
            <DateRow eventAt={card.eventAt} />
          </div>
        </header>
      )
    case 'split':
      return (
        <header className="px-5 pt-10">
          <Tagline card={card} />
          <div className="mt-4 grid grid-cols-[1fr_44%] items-end gap-4">
            <div className="text-left">
              <Names card={card} size="text-4xl" />
              {p && (
                <div className="mt-5 border-l-2 pl-3" style={{ borderColor: 'var(--c-primary)' }}>
                  <div className="tc-head text-4xl font-bold">
                    {p.day}.{p.month}
                  </div>
                  <div className="tc-muted text-sm font-semibold tracking-[0.3em]">{p.year}</div>
                  <div className="tc-muted mt-1 text-xs uppercase tracking-widest">
                    {p.weekday} · {p.time}
                  </div>
                </div>
              )}
            </div>
            <Avatar src={card.avatar} alt={alt} className="aspect-[3/4] w-full" />
          </div>
          <div className="tc-divider mt-6">{t.ornament}</div>
        </header>
      )
    case 'arch':
      return (
        <header className="px-5 pt-10 text-center">
          <div className="tc-orn">
            {t.ornament} {t.ornament} {t.ornament}
          </div>
          <div className="mt-3">
            <Tagline card={card} />
          </div>
          <Avatar src={card.avatar} alt={alt} className="tc-arch mx-auto mt-5 aspect-[3/4] w-60 border-4" />
          <div className="mt-5">
            <Names card={card} size="text-5xl" />
          </div>
          <DateRow eventAt={card.eventAt} />
        </header>
      )
    case 'banner':
      return (
        <header className="text-center">
          <div className="px-5 pb-16 pt-10" style={{ background: 'var(--c-primary)', color: 'var(--c-on-primary)' }}>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] opacity-85">{card.tagline}</p>
            <h1 className="mt-3 text-5xl font-bold break-words" style={{ fontFamily: 'var(--f-head)' }}>
              {displayNames(card).main}
            </h1>
            {p && (
              <p className="mt-3 text-sm font-semibold tracking-widest opacity-90">
                {p.weekday} · {p.day}.{p.month}.{p.year}
              </p>
            )}
          </div>
          <svg className="tc-wave -mt-10" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden>
            <path d="M0 20 Q 50 0 100 20 T 200 20 T 300 20 T 400 20 V40 H0 Z" fill="currentColor" />
          </svg>
          <Avatar src={card.avatar} alt={alt} className="mx-auto -mt-16 h-36 w-36 rounded-full border-4 shadow-lg" />
          <div className="tc-orn mt-3">{t.ornament}</div>
        </header>
      )
    case 'polaroid':
      return (
        <header className="px-5 pt-12 text-center">
          <Tagline card={card} />
          <div className="relative mx-auto mt-6 w-64 -rotate-3">
            <div className="tc-tape" />
            <div className="tc-polaroid">
              <Avatar src={card.avatar} alt={alt} className="aspect-square w-full" />
            </div>
          </div>
          <div className="mt-6">
            <Names card={card} size="text-5xl" />
          </div>
          {p && (
            <p className="tc-muted mt-3 text-lg font-semibold">
              {t.ornament} {p.day}/{p.month}/{p.year} {t.ornament}
            </p>
          )}
        </header>
      )
    default:
      return (
        <header className="px-5 pt-12 text-center">
          <div className="tc-divider text-xl">{t.ornament}</div>
          <div className="mt-3">
            <Tagline card={card} />
          </div>
          <div className="mt-5">
            <Names card={card} size="text-6xl" />
          </div>
          <Avatar src={card.avatar} alt={alt} className="mx-auto mt-6 h-48 w-48 rounded-full border-4 shadow-md" />
          <DateRow eventAt={card.eventAt} />
        </header>
      )
  }
}
