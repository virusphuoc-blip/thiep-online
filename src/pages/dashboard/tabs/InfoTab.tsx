import { useState } from 'react'
import { Alert } from '../../../components/ui'
import { updateCard } from '../../../lib/db'
import { getCategory, getTemplate } from '../../../templates'
import { displayNames } from '../../../card/names'
import { CardFields } from '../CardFields'
import { infoErrors, type InfoFields } from '../infoFields'
import type { TabProps } from '../Editor'
import { useSave } from './useSave'

export function InfoTab({ card, features: f }: TabProps) {
  const pick = (): InfoFields => ({
    groom: card.groom,
    bride: card.bride,
    host: card.host,
    tagline: card.tagline,
    eventAt: card.eventAt,
    venueName: card.venueName,
    venueAddress: card.venueAddress,
    mapUrl: card.mapUrl,
    message: card.message,
    avatar: card.avatar,
    liveUrl: card.liveUrl,
  })
  const [v, setV] = useState<InfoFields>(pick)
  const { busy, msg, setMsg, run } = useSave()
  const couple = getCategory(getTemplate(card.template).category).couple

  const save = () => {
    const e = infoErrors(v, couple)
    if (e) return setMsg({ kind: 'error', text: e })
    const patch = { ...v, groom: v.groom.trim(), bride: v.bride.trim(), host: v.host.trim() }
    run(() => updateCard(card.id, { ...patch, title: displayNames({ ...patch, template: card.template, title: card.title }).main.slice(0, 120) }))
  }

  return (
    <div className="card space-y-4">
      <CardFields allowLive={f.live} template={card.template} value={v} onChange={(p) => setV((x) => ({ ...x, ...p }))} />
      {msg && <Alert kind={msg.kind}>{msg.text}</Alert>}
      <button type="button" className="btn-primary w-full" disabled={busy} onClick={save}>
        {busy ? 'Đang lưu…' : 'Lưu thông tin'}
      </button>
    </div>
  )
}
