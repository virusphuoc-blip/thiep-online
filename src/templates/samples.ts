import type { Card, CardExtras } from '../lib/types'
import { getCategory, getTemplate, type Template } from './index'

function svgData(t: Template, label: string, i: number): string {
  const c = t.colors
  const angle = (i * 47) % 360
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600"><defs><linearGradient id="g" gradientTransform="rotate(${angle} .5 .5)"><stop offset="0" stop-color="${c.primary}"/><stop offset="1" stop-color="${c.accent}"/></linearGradient></defs><rect width="600" height="600" fill="url(#g)"/><circle cx="${150 + ((i * 90) % 300)}" cy="${200 + ((i * 70) % 200)}" r="${120 + (i % 3) * 30}" fill="#fff" opacity=".18"/><text x="300" y="330" font-size="120" text-anchor="middle" fill="#fff" opacity=".85">${label}</text></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const EMOJI: Record<string, string[]> = {
  cuoi: ['💍', '💐', '🥂', '💞', '🌸', '🕊️', '💒', '❤️'],
  'dinh-hon': ['💍', '🌹', '💞', '🎁', '🌸', '❤️'],
  'sinh-nhat': ['🎂', '🎈', '🎉', '🎁', '🧁', '🥳'],
  'thoi-noi': ['🍼', '🧸', '🎈', '👶', '🎂', '⭐'],
  'tan-gia': ['🏡', '🔑', '🪴', '🛋️', '🎉', '🍽️'],
  'khai-truong': ['🎊', '🏪', '🎉', '🧧', '💐', '✨'],
  'mung-tho': ['🍑', '🎋', '🏮', '🍵', '🌺', '🎂'],
  'tot-nghiep': ['🎓', '📜', '🏆', '📚', '🎉', '🌟'],
  'day-thang': ['👶', '🍼', '🧸', '🎀', '☁️', '⭐'],
  'ky-niem': ['💍', '🥂', '💞', '🌹', '📷', '❤️'],
}

function futureDate(days: number): string {
  const d = new Date(Date.now() + days * 86400_000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T17:30`
}

const HOSTS: Record<string, { host: string; tagline: string; venue: string; address: string }> = {
  cuoi: { host: '', tagline: 'Lễ Thành Hôn', venue: 'Trung tâm Tiệc cưới Hoa Sen', address: '123 Nguyễn Văn Linh, Quận 7, TP. Hồ Chí Minh' },
  'dinh-hon': { host: '', tagline: 'Lễ Đính Hôn', venue: 'Tư gia nhà gái', address: '45 Lê Lợi, TP. Huế' },
  'sinh-nhat': { host: 'Bé Na', tagline: 'Mừng sinh nhật 5 tuổi', venue: 'Nhà hàng Kids Land', address: '88 Trần Hưng Đạo, Quận 1, TP. Hồ Chí Minh' },
  'thoi-noi': { host: 'Bé Bơ', tagline: 'Mừng bé tròn 1 tuổi', venue: 'Nhà hàng Hương Quê', address: '12 Phạm Văn Đồng, Cầu Giấy, Hà Nội' },
  'tan-gia': { host: 'Gia đình anh Minh & chị Lan', tagline: 'Mừng tân gia', venue: 'Nhà mới', address: '27 Đường số 9, Thủ Đức, TP. Hồ Chí Minh' },
  'khai-truong': { host: 'Cà phê Mộc', tagline: 'Lễ khai trương', venue: 'Cà phê Mộc', address: '5 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh' },
  'mung-tho': { host: 'Cụ ông Nguyễn Văn An', tagline: 'Mừng thọ 80 tuổi', venue: 'Nhà thờ họ Nguyễn', address: 'Xã Lộc Ninh, Bình Phước' },
  'day-thang': { host: 'Bé Sữa', tagline: 'Mừng bé đầy tháng', venue: 'Tư gia', address: '19 Hoàng Diệu, Hải Châu, Đà Nẵng' },
  'ky-niem': { host: '', tagline: 'Kỷ niệm 10 năm ngày cưới', venue: 'Nhà hàng Ngói Đỏ', address: '6 Hai Bà Trưng, Quận 1, TP. Hồ Chí Minh' },
  'tot-nghiep': { host: 'Trần Minh Khoa', tagline: 'Lễ tốt nghiệp Đại học', venue: 'Hội trường A, ĐH Bách Khoa', address: '268 Lý Thường Kiệt, Quận 10, TP. Hồ Chí Minh' },
}

export function sampleCard(templateId: string): { card: Card; extras: CardExtras } {
  const t = getTemplate(templateId)
  const cat = getCategory(t.category)
  const h = HOSTS[t.category]
  const emo = EMOJI[t.category]
  const couple = cat.couple
  const card: Card = {
    id: 'mau',
    ownerUid: '',
    ownerEmail: '',
    slug: `mau-${t.id}`,
    template: t.id,
    title: couple ? 'Minh Anh & Thu Hà' : h.host,
    groom: couple ? 'Minh Anh' : '',
    bride: couple ? 'Thu Hà' : '',
    host: h.host,
    tagline: h.tagline,
    eventAt: futureDate(45),
    venueName: h.venue,
    venueAddress: h.address,
    mapUrl: '',
    message: cat.defaultMessage,
    avatar: svgData(t, emo[0], 0),
    color: '',
    font: '',
    effects: true,
    music: t.music,
    liveUrl: 'https://www.youtube.com/',
    bank: { bin: '970436', accountNo: '0123456789', accountName: couple ? 'NGUYEN MINH ANH' : 'NGUYEN VAN A' },
    hidden: false,
    views: 128,
    rsvpCount: 12,
  }
  const extras: CardExtras = {
    photos: emo.slice(0, 6).map((e, i) => ({ id: `p0${i + 1}`, src: svgData(t, e, i + 1) })),
    moments: couple
      ? [
          { id: 'm01', date: '2019-09-02', title: 'Lần đầu gặp gỡ', desc: 'Một buổi chiều mưa ở quán cà phê nhỏ.', image: svgData(t, emo[1], 7) },
          { id: 'm02', date: '2022-02-14', title: 'Lời tỏ tình', desc: 'Bó hoa đầu tiên và câu nói "Làm người yêu anh nhé".', image: '' },
          { id: 'm03', date: '2025-10-20', title: 'Cầu hôn', desc: 'Chiếc nhẫn và cái gật đầu hạnh phúc.', image: svgData(t, emo[2], 8) },
        ]
      : [
          { id: 'm01', date: '2021-06-01', title: 'Khởi đầu', desc: 'Những bước đầu tiên đầy háo hức.', image: svgData(t, emo[1], 7) },
          { id: 'm02', date: '2024-03-08', title: 'Cột mốc đáng nhớ', desc: 'Một năm với thật nhiều niềm vui.', image: '' },
        ],
    gifts: [
      { id: 'g01', name: couple ? 'Bộ nồi inox cao cấp' : 'Bộ đồ chơi xếp hình', link: 'https://shopee.vn/', price: 1200000, claimed: false, claimedBy: '' },
      { id: 'g02', name: couple ? 'Máy pha cà phê' : 'Sách tranh', link: 'https://tiki.vn/', price: 2500000, claimed: true, claimedBy: 'Lan' },
    ],
    wishes: [
      { id: 'w1', name: 'Hoàng Lan', text: 'Chúc mừng hạnh phúc, mãi mãi bên nhau nhé!' },
      { id: 'w2', name: 'Anh Tuấn', text: 'Chúc mọi điều tốt đẹp nhất sẽ đến!' },
    ],
  }
  return { card, extras }
}
