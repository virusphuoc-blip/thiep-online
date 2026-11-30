import { BASE_TEMPLATES } from './builtin'
import { MORE_TEMPLATES } from './more'

export type CategoryId = string

export interface Category {
  id: CategoryId
  name: string
  couple: boolean
  hostLabel: string
  hostPlaceholder: string
  taglinePlaceholder: string
  eventLabel: string
  defaultMessage: string
  storyTitle: string
  giftTitle: string
  bankTitle: string
  /** Xóa mềm: ẩn khỏi danh sách nhưng thiệp cũ vẫn hiển thị đúng. */
  deleted?: boolean
}

export const BUILTIN_CATEGORIES: Category[] = [
  {
    id: 'cuoi',
    name: 'Thiệp cưới',
    couple: true,
    hostLabel: '',
    hostPlaceholder: '',
    taglinePlaceholder: 'VD: Lễ Thành Hôn',
    eventLabel: 'Tiệc cưới',
    defaultMessage:
      'Trân trọng kính mời quý khách đến chung vui cùng gia đình chúng tôi trong ngày trọng đại. Sự hiện diện của quý khách là niềm vinh hạnh cho gia đình chúng tôi.',
    storyTitle: 'Chuyện tình yêu',
    giftTitle: 'Quà cưới mong muốn',
    bankTitle: 'Mừng cưới online',
  },
  {
    id: 'dinh-hon',
    name: 'Lễ hỏi / Đính hôn',
    couple: true,
    hostLabel: '',
    hostPlaceholder: '',
    taglinePlaceholder: 'VD: Lễ Đính Hôn',
    eventLabel: 'Lễ đính hôn',
    defaultMessage: 'Trân trọng kính mời quý khách đến dự lễ đính hôn và chung vui cùng hai gia đình chúng tôi.',
    storyTitle: 'Chuyện tình yêu',
    giftTitle: 'Quà mong muốn',
    bankTitle: 'Gửi quà mừng online',
  },
  {
    id: 'sinh-nhat',
    name: 'Sinh nhật',
    couple: false,
    hostLabel: 'Tên người mừng sinh nhật',
    hostPlaceholder: 'VD: Bé Na',
    taglinePlaceholder: 'VD: Mừng sinh nhật 5 tuổi',
    eventLabel: 'Tiệc sinh nhật',
    defaultMessage: 'Mời bạn đến chung vui tiệc sinh nhật, cùng thổi nến, ăn bánh và lưu lại thật nhiều kỷ niệm vui!',
    storyTitle: 'Kỷ niệm đáng nhớ',
    giftTitle: 'Quà mong muốn',
    bankTitle: 'Gửi quà mừng online',
  },
  {
    id: 'thoi-noi',
    name: 'Thôi nôi',
    couple: false,
    hostLabel: 'Tên bé',
    hostPlaceholder: 'VD: Bé Bơ',
    taglinePlaceholder: 'VD: Mừng bé tròn 1 tuổi',
    eventLabel: 'Tiệc thôi nôi',
    defaultMessage: 'Gia đình trân trọng kính mời quý khách đến dự tiệc thôi nôi, chung vui mừng bé tròn một tuổi.',
    storyTitle: 'Bé lớn lên từng ngày',
    giftTitle: 'Quà cho bé',
    bankTitle: 'Gửi quà mừng online',
  },
  {
    id: 'tan-gia',
    name: 'Tân gia',
    couple: false,
    hostLabel: 'Gia chủ',
    hostPlaceholder: 'VD: Gia đình anh Minh & chị Lan',
    taglinePlaceholder: 'VD: Mừng tân gia',
    eventLabel: 'Tiệc tân gia',
    defaultMessage: 'Gia đình chúng tôi vừa về nhà mới, trân trọng kính mời quý khách đến dự tiệc tân gia và chung vui cùng gia đình.',
    storyTitle: 'Hành trình xây tổ ấm',
    giftTitle: 'Quà mong muốn',
    bankTitle: 'Gửi quà mừng online',
  },
  {
    id: 'khai-truong',
    name: 'Khai trương',
    couple: false,
    hostLabel: 'Tên cửa hàng / doanh nghiệp',
    hostPlaceholder: 'VD: Cà phê Mộc',
    taglinePlaceholder: 'VD: Lễ khai trương',
    eventLabel: 'Lễ khai trương',
    defaultMessage: 'Trân trọng kính mời quý khách đến dự lễ khai trương. Rất hân hạnh được đón tiếp quý khách!',
    storyTitle: 'Chặng đường hình thành',
    giftTitle: 'Quà mừng mong muốn',
    bankTitle: 'Gửi quà mừng online',
  },
  {
    id: 'mung-tho',
    name: 'Mừng thọ',
    couple: false,
    hostLabel: 'Người được mừng thọ',
    hostPlaceholder: 'VD: Cụ ông Nguyễn Văn An',
    taglinePlaceholder: 'VD: Mừng thọ 80 tuổi',
    eventLabel: 'Tiệc mừng thọ',
    defaultMessage: 'Con cháu trong gia đình trân trọng kính mời quý khách đến dự tiệc mừng thọ, chúc ông bà sống lâu trăm tuổi.',
    storyTitle: 'Những dấu mốc cuộc đời',
    giftTitle: 'Quà mừng mong muốn',
    bankTitle: 'Gửi quà mừng online',
  },
  {
    id: 'tot-nghiep',
    name: 'Tốt nghiệp',
    couple: false,
    hostLabel: 'Tên tân cử nhân',
    hostPlaceholder: 'VD: Trần Minh Khoa',
    taglinePlaceholder: 'VD: Lễ tốt nghiệp Đại học',
    eventLabel: 'Lễ tốt nghiệp',
    defaultMessage: 'Mình đã chính thức tốt nghiệp! Rất mong bạn đến chung vui và lưu lại khoảnh khắc đáng nhớ này cùng mình.',
    storyTitle: 'Hành trình học tập',
    giftTitle: 'Quà mong muốn',
    bankTitle: 'Gửi quà mừng online',
  },
  {
    id: 'day-thang',
    name: 'Đầy tháng',
    couple: false,
    hostLabel: 'Tên bé',
    hostPlaceholder: 'VD: Bé Sữa',
    taglinePlaceholder: 'VD: Mừng bé đầy tháng',
    eventLabel: 'Tiệc đầy tháng',
    defaultMessage: 'Bé đã tròn một tháng tuổi! Gia đình trân trọng kính mời bạn đến chung vui, chúc phúc cho bé luôn khỏe mạnh, hay ăn chóng lớn.',
    storyTitle: 'Những ngày đầu đời',
    giftTitle: 'Quà cho bé',
    bankTitle: 'Gửi quà mừng online',
  },
  {
    id: 'ky-niem',
    name: 'Kỷ niệm ngày cưới',
    couple: true,
    hostLabel: '',
    hostPlaceholder: '',
    taglinePlaceholder: 'VD: Kỷ niệm 10 năm ngày cưới',
    eventLabel: 'Tiệc kỷ niệm',
    defaultMessage: 'Cảm ơn những năm tháng yêu thương và đồng hành. Trân trọng kính mời bạn đến chung vui trong ngày kỷ niệm ngày cưới của chúng tôi.',
    storyTitle: 'Chặng đường bên nhau',
    giftTitle: 'Quà mong muốn',
    bankTitle: 'Gửi quà mừng online',
  },
]

export type Layout = 'center' | 'frame' | 'split' | 'arch' | 'banner' | 'polaroid'
export type SectionStyle = 'card' | 'line' | 'boxed'
export type Effect = 'petals' | 'confetti' | 'sparkles' | 'hearts' | 'balloons'

export interface Template {
  id: string
  name: string
  category: CategoryId
  description: string
  colors: { bg: string; surface: string; primary: string; accent: string; text: string; muted: string; border: string }
  fonts: { heading: string; body: string }
  layout: Layout
  section: SectionStyle
  ornament: string
  pattern: string
  effect: Effect
  music: string
  radius: string
  /** Mẫu do quản trị tạo thêm (lưu trong platform/catalog). */
  custom?: boolean
  /** Xóa mềm: ẩn khỏi danh sách nhưng thiệp cũ vẫn hiển thị đúng. */
  deleted?: boolean
}

/** 100 mẫu có sẵn trong mã nguồn (50 mẫu gốc + 50 mẫu bổ sung). */
export const BUILTIN_TEMPLATES: Template[] = [...BASE_TEMPLATES, ...MORE_TEMPLATES]

export interface FontOption {
  name: string
  family: string
}

/** Font Google Fonts có hỗ trợ tiếng Việt (đã nạp trong index.html). */
export const FONTS: FontOption[] = [
  { name: 'Playfair Display', family: "'Playfair Display', serif" },
  { name: 'Great Vibes', family: "'Great Vibes', cursive" },
  { name: 'Dancing Script', family: "'Dancing Script', cursive" },
  { name: 'Cormorant Garamond', family: "'Cormorant Garamond', serif" },
  { name: 'Prata', family: "'Prata', serif" },
  { name: 'Lora', family: "'Lora', serif" },
  { name: 'Merriweather', family: "'Merriweather', serif" },
  { name: 'Noto Serif Display', family: "'Noto Serif Display', serif" },
  { name: 'Montserrat', family: "'Montserrat', sans-serif" },
  { name: 'Josefin Sans', family: "'Josefin Sans', sans-serif" },
  { name: 'Oswald', family: "'Oswald', sans-serif" },
  { name: 'Baloo 2', family: "'Baloo 2', cursive" },
  { name: 'Pacifico', family: "'Pacifico', cursive" },
  { name: 'Patrick Hand', family: "'Patrick Hand', cursive" },
  { name: 'Quicksand', family: "'Quicksand', sans-serif" },
  { name: 'Nunito', family: "'Nunito', sans-serif" },
  { name: 'Be Vietnam Pro', family: "'Be Vietnam Pro', sans-serif" },
  { name: 'Lobster', family: "'Lobster', cursive" },
  { name: 'Charm', family: "'Charm', cursive" },
  { name: 'Alegreya', family: "'Alegreya', serif" },
  { name: 'Raleway', family: "'Raleway', sans-serif" },
  { name: 'Lexend', family: "'Lexend', sans-serif" },
  { name: 'Comfortaa', family: "'Comfortaa', sans-serif" },
  { name: 'Mali', family: "'Mali', cursive" },
  { name: 'Itim', family: "'Itim', cursive" },
]

/** Phông chữ cho phép chủ thiệp chọn làm chữ tiêu đề. */
export const CUSTOM_FONTS = ['Playfair Display', 'Great Vibes', 'Dancing Script', 'Cormorant Garamond', 'Prata', 'Montserrat', 'Pacifico', 'Baloo 2', 'Lobster', 'Charm', 'Raleway', 'Comfortaa']

export function fontFamily(name: string): string {
  return FONTS.find((f) => f.name === name)?.family || `'${name}', serif`
}

export const PALETTE = ['#c2185b', '#d32f2f', '#b5653f', '#d4af37', '#4e7d3a', '#1f6f5c', '#0277bd', '#1f2d4d', '#7b5ea7', '#ec407a', '#ff6f61', '#111111']

export const COLOR_RE = /^#[0-9a-fA-F]{6}$/

export * from './registry'
