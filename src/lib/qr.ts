import QRCode from 'qrcode'

export async function qrDataUrl(text: string, opts: { size?: number; dark?: string; light?: string } = {}): Promise<string> {
  return QRCode.toDataURL(text, {
    width: opts.size ?? 512,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: opts.dark ?? '#111111', light: opts.light ?? '#ffffff' },
  })
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
}

export const CHECKIN_PREFIX = 'THIEPCHECKIN'

export function checkinPayload(cardId: string, rsvpId: string): string {
  return `${CHECKIN_PREFIX}:${cardId}:${rsvpId}`
}

export function parseCheckin(text: string): { cardId: string; rsvpId: string } | null {
  const m = new RegExp(`^${CHECKIN_PREFIX}:([A-Za-z0-9]{6,40}):([A-Za-z0-9]{6,40})$`).exec(text.trim())
  return m ? { cardId: m[1], rsvpId: m[2] } : null
}
