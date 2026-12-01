import { useEffect, useRef, useState } from 'react'
import './card.css'
import type { Card, CardExtras } from '../lib/types'
import type { RsvpInput } from '../lib/db'
import { cardUrl } from '../lib/env'
import { getCategory } from '../templates'
import { themeOf } from './theme'
import { CardFront } from './CardFront'
import { DownloadCard } from './DownloadCard'
import { displayNames, eventTitle } from './names'
import { Album, BankGift, EventInfo, GiftList, Guestbook, QrCodes, RsvpBlock, Section, ShareBar, SongRequest, Timeline } from './sections'
import { MusicPlayer, getPreset } from './music'
import { runEffect } from './effects'
import { APP_NAME, COPYRIGHT, VERSION } from '../version'
import { ALL_FEATURES, type Features } from '../lib/plans'
import { maskCard } from './mask'

export interface CardActions {
  submitRsvp: (r: RsvpInput) => Promise<string>
  claimGift: (giftId: string, name: string) => Promise<void>
  addSong: (song: string, name: string) => Promise<void>
}

interface Props {
  card: Card
  extras: CardExtras
  actions: CardActions
  /** Hiển thị lồng trong trang quản lý: không có màn hình mở thiệp, nhạc và hiệu ứng. */
  embedded?: boolean
  /** Tính năng theo gói của chủ thiệp (mặc định: đủ, dùng cho trang xem mẫu). */
  features?: Features
}

export function CardView({ card: rawCard, extras: rawExtras, actions, embedded, features: f = ALL_FEATURES }: Props) {
  const { card, extras } = maskCard(rawCard, rawExtras, f)
  const { t, style, primary } = themeOf(card)
  const cat = getCategory(t.category)
  const names = displayNames(card)
  const title = eventTitle(card, t, names.main)
  const [opened, setOpened] = useState(!!embedded)
  const [playing, setPlaying] = useState(false)
  const player = useRef<MusicPlayer | null>(null)
  const fx = useRef<HTMLCanvasElement | null>(null)
  const preset = getPreset(card.music)

  useEffect(() => {
    return () => player.current?.dispose()
  }, [])

  useEffect(() => {
    if (!opened || embedded || !card.effects || !fx.current) return
    return runEffect(fx.current, t.effect, [primary, t.colors.accent, t.colors.border, '#ffffff'])
  }, [opened, embedded, card.effects, t.effect, primary, t.colors.accent, t.colors.border])

  const toggleMusic = () => {
    if (!preset) return
    if (!player.current) player.current = new MusicPlayer(preset)
    if (player.current.playing) {
      player.current.stop()
      setPlaying(false)
    } else {
      player.current.start()
      setPlaying(true)
    }
  }

  const open = () => {
    setOpened(true)
    if (preset && !player.current?.playing) toggleMusic()
  }

  return (
    <div className={`tc sec-${t.section}`} style={style} data-template={t.id}>
      {!embedded && (
        <div className={`tc-cover ${opened ? 'open' : ''}`} aria-hidden={opened}>
          <div className="px-6 text-center">
            <div className="tc-orn text-2xl">{t.ornament}</div>
            <p className="tc-muted mt-3 text-xs font-semibold uppercase tracking-[0.35em]">{card.tagline || cat.eventLabel}</p>
            <h1 className="tc-head mt-3 text-5xl font-bold break-words">{names.main}</h1>
            <p className="tc-muted mt-4 text-sm">Trân trọng kính mời bạn</p>
            <button type="button" className="tc-btn tc-float mt-6 !px-7 !py-3 !text-base" onClick={open}>
              💌 Mở thiệp
            </button>
          </div>
        </div>
      )}
      {!embedded && <canvas ref={fx} className="tc-fx" aria-hidden />}

      <CardFront card={card} t={t} clock={f.countdown} />

      <div className="tc-wrap">
        {card.message && (
          <section className="tc-sec">
            <p className="whitespace-pre-line text-[15px] leading-relaxed">{card.message}</p>
          </section>
        )}


        <Section id="su-kien" title={cat.eventLabel}>
          <EventInfo card={card} title={title} directions={f.mapqr} calendar={f.calendar} />
        </Section>

        {extras.moments.length > 0 && (
          <Section id="cau-chuyen" title={cat.storyTitle}>
            <Timeline moments={extras.moments} />
          </Section>
        )}

        {extras.photos.length > 0 && (
          <Section id="album" title="Album ảnh" sub="Bấm vào ảnh để xem lớn">
            <Album photos={extras.photos} />
          </Section>
        )}

        {f.rsvp && (
          <Section id="rsvp" title="Xác nhận tham dự" sub="Vui lòng cho chúng tôi biết bạn có đến được không">
            <RsvpBlock card={card} onSubmit={actions.submitRsvp} checkin={f.checkin} guestbook={f.guestbook} />
          </Section>
        )}

        {f.guestbook && (
          <Section id="luu-but" title="Sổ lưu bút" sub={`${extras.wishes.length} lời chúc`}>
            <Guestbook wishes={extras.wishes} />
          </Section>
        )}

        {card.bank.bin && card.bank.accountNo && (
          <Section id="mung-online" title={cat.bankTitle} sub="Quét mã VietQR hoặc sao chép số tài khoản">
            <BankGift card={card} />
          </Section>
        )}

        {extras.gifts.length > 0 && (
          <Section id="qua" title={cat.giftTitle} sub="Bấm “Tặng món này” để tránh trùng quà">
            <GiftList gifts={extras.gifts} onClaim={actions.claimGift} />
          </Section>
        )}

        {f.songs && (
          <Section id="bai-hat" title="Yêu cầu bài hát" sub="Bạn muốn nghe bài gì trong buổi tiệc?">
            <SongRequest onSubmit={actions.addSong} />
          </Section>
        )}

        {(f.png || f.pdf) && (
          <Section id="tai-thiep" title="Tải thiệp về" sub="Lưu mặt trước thiệp về máy – ảnh PNG sắc nét hoặc PDF để in">
            <DownloadCard card={card} png={f.png} pdf={f.pdf} clock={f.countdown} />
          </Section>
        )}

        {f.mapqr && (
          <Section id="ma-qr" title="Mã QR" sub="Quét để mở thiệp hoặc chỉ đường – tải PNG để in lên thiệp giấy">
            <QrCodes card={card} primary={primary} />
          </Section>
        )}

        {f.share && (
          <Section id="chia-se" title="Chia sẻ thiệp">
            <ShareBar url={cardUrl(card.slug)} title={title} />
          </Section>
        )}

        <footer className="tc-muted mt-8 text-center text-xs">
          <div className="tc-orn mb-2">{t.ornament}</div>
          <p>{COPYRIGHT}</p>
          <p className="mt-1">
            Liên hệ: <a href="mailto:lienhe@vhphuoc.io.vn" className="underline">lienhe@vhphuoc.io.vn</a>
          </p>
          <p className="mt-1">
            Tạo thiệp miễn phí tại{' '}
            <a href="/" className="underline">
              {APP_NAME}
            </a>{' '}
            · v{VERSION}
          </p>
        </footer>
      </div>

      {preset && opened && (
        <button
          type="button"
          onClick={toggleMusic}
          className={`fixed bottom-4 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full text-xl shadow-lg ${playing ? 'tc-spin' : ''}`}
          style={{ background: 'var(--c-primary)', color: 'var(--c-on-primary)', position: embedded ? 'absolute' : 'fixed' }}
          aria-label={playing ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
          title={playing ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
        >
          {playing ? '♫' : '🔇'}
        </button>
      )}
    </div>
  )
}
