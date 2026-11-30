import type { Effect, Layout, SectionStyle, Template } from './index'
import { diag, dots, glow, grid } from './patterns'

type C = [bg: string, surface: string, primary: string, accent: string, text: string, muted: string, border: string]

function T(
  id: string,
  name: string,
  category: string,
  description: string,
  [bg, surface, primary, accent, text, muted, border]: C,
  [heading, body]: [string, string],
  layout: Layout,
  section: SectionStyle,
  ornament: string,
  pattern: string,
  effect: Effect,
  music: string,
  radius: string,
): Template {
  return { id, name, category, description, colors: { bg, surface, primary, accent, text, muted, border }, fonts: { heading, body }, layout, section, ornament, pattern, effect, music, radius }
}

/** 50 mẫu bổ sung (tổng 100): mỗi danh mục thêm 5 mẫu. */
export const MORE_TEMPLATES: Template[] = [
  // ---- Cưới (+5) ----
  T('cuoi-ngoc-trai', 'Ngọc trai thanh lịch', 'cuoi', 'Trắng ngà – sâm panh, ánh ngọc trai dịu nhẹ, sang trọng tinh tế.', ['#fbf8f3', '#ffffff', '#9c7a4a', '#e6d3b3', '#3b2f22', '#7d6c58', '#eadfcd'], ['Alegreya', 'Raleway'], 'frame', 'line', '◈', glow('rgba(230,211,179,.45)', 'rgba(156,122,74,.10)'), 'sparkles', 'piano', '4px'),
  T('cuoi-xanh-sage', 'Xanh sage tối giản', 'cuoi', 'Xanh xô thơm dịu mắt, bố cục thoáng, chữ không chân hiện đại.', ['#f2f4ef', '#ffffff', '#6b7f5e', '#b9c6a8', '#2d3527', '#6d7765', '#d9e0d0'], ['Raleway', 'Lexend'], 'split', 'line', '·', 'none', 'petals', 'piano', '0px'),
  T('cuoi-song-hy-hien-dai', 'Song Hỷ hiện đại', 'cuoi', 'Chữ Song Hỷ đỏ trên nền kem – truyền thống trong dáng vẻ hiện đại.', ['#fff8f0', '#ffffff', '#c8102e', '#e9b44c', '#3a1010', '#8a5a4a', '#f1d3c0'], ['Charm', 'Be Vietnam Pro'], 'arch', 'boxed', '囍', dots('rgba(200,16,46,.07)'), 'hearts', 'truyen-thong', '12px'),
  T('cuoi-hoa-dao', 'Hoa đào mùa xuân', 'cuoi', 'Hồng hoa đào, chữ tròn đáng yêu, cánh hoa bay ngày xuân.', ['#fff4f6', '#ffffff', '#e05780', '#ffb3c6', '#4a2030', '#90606f', '#ffd6e0'], ['Mali', 'Quicksand'], 'polaroid', 'card', '🌸', glow('rgba(255,179,198,.40)', 'rgba(224,87,128,.12)'), 'petals', 'hop-nhac', '20px'),
  T('cuoi-ruou-vang', 'Đỏ rượu vang', 'cuoi', 'Đỏ rượu vang trầm ấm cùng ánh vàng – quý phái cho tiệc tối.', ['#2a0f17', '#3a1520', '#e8c27a', '#c97b84', '#fbeee6', '#d1aeb3', '#5a2a35'], ['Playfair Display', 'Raleway'], 'center', 'boxed', '❧', glow('rgba(232,194,122,.16)', 'rgba(201,123,132,.14)'), 'sparkles', 'piano', '6px'),
  // ---- Lễ hỏi / Đính hôn (+5) ----
  T('dinh-hon-mam-qua', 'Mâm quả đỏ son', 'dinh-hon', 'Đỏ son – vàng, mâm quả sính lễ theo nghi thức truyền thống.', ['#fff3ea', '#fffaf5', '#a4161a', '#e5a823', '#3d1208', '#86563e', '#f0cfb0'], ['Noto Serif Display', 'Be Vietnam Pro'], 'frame', 'boxed', '🧧', diag('rgba(164,22,26,.05)'), 'sparkles', 'truyen-thong', '4px'),
  T('dinh-hon-kim-cuong', 'Nhẫn kim cương', 'dinh-hon', 'Xanh xám ánh bạc, lấp lánh như viên kim cương – sang trọng.', ['#f5f6f8', '#ffffff', '#3c4a63', '#a7b4c9', '#1d2433', '#5d6779', '#dde2ea'], ['Cormorant Garamond', 'Lexend'], 'center', 'line', '💍', glow('rgba(167,180,201,.35)', 'rgba(60,74,99,.10)'), 'sparkles', 'piano', '8px'),
  T('dinh-hon-tim-mong-mo', 'Tím mộng mơ', 'dinh-hon', 'Tím mộng mơ – hồng phấn, chữ bay bổng dễ thương.', ['#f7f1fd', '#ffffff', '#9b59b6', '#f5a3c7', '#3e2452', '#7d6590', '#e7d6f5'], ['Lobster', 'Nunito'], 'polaroid', 'card', '💜', dots('rgba(155,89,182,.12)'), 'hearts', 'hop-nhac', '22px'),
  T('dinh-hon-toi-gian', 'Đính hôn tối giản', 'dinh-hon', 'Trắng – đen điểm vàng, chữ in hoa thanh mảnh, nhiều khoảng trống.', ['#ffffff', '#fafafa', '#1f1f1f', '#c9a96e', '#1f1f1f', '#6e6e6e', '#e8e8e8'], ['Josefin Sans', 'Raleway'], 'split', 'line', '&', 'none', 'confetti', 'piano', '0px'),
  T('dinh-hon-hoa-sen', 'Sen hồng thanh khiết', 'dinh-hon', 'Hồng sen – xanh lá, thanh khiết và đậm hồn Việt.', ['#f6faf5', '#ffffff', '#d1497a', '#4f8a5b', '#26332a', '#62756a', '#d7e6d9'], ['Prata', 'Lora'], 'arch', 'card', '🪷', glow('rgba(209,73,122,.14)', 'rgba(79,138,91,.14)'), 'petals', 'truyen-thong', '16px'),
  // ---- Sinh nhật (+5) ----
  T('sinh-nhat-khung-long', 'Khủng long tinh nghịch', 'sinh-nhat', 'Xanh lá – cam tươi, khủng long ngộ nghĩnh cho bé trai.', ['#f1fbe9', '#ffffff', '#43a047', '#ff9800', '#21391b', '#5e7a55', '#cfeabb'], ['Itim', 'Nunito'], 'banner', 'card', '🦖', dots('rgba(67,160,71,.14)'), 'balloons', 'vui-tuoi', '20px'),
  T('sinh-nhat-ky-lan', 'Kỳ lân cầu vồng', 'sinh-nhat', 'Tím – xanh ngọc lấp lánh, kỳ lân cầu vồng cho bé gái.', ['#fdf3ff', '#ffffff', '#a855f7', '#22d3ee', '#3b1f4f', '#7a5f8f', '#ecd5fb'], ['Pacifico', 'Quicksand'], 'arch', 'card', '🦄', glow('rgba(168,85,247,.20)', 'rgba(34,211,238,.20)'), 'sparkles', 'vui-tuoi', '24px'),
  T('sinh-nhat-toi-gian', 'Sinh nhật tối giản', 'sinh-nhat', 'Nền sáng, điểm cam đỏ, chữ hình học gọn gàng.', ['#f7f5f2', '#ffffff', '#e4572e', '#2b2b2b', '#222222', '#6b6b6b', '#e5e1dc'], ['Lexend', 'Lexend'], 'split', 'line', '+1', 'none', 'confetti', 'piano', '2px'),
  T('sinh-nhat-kim-tuyen', 'Dạ tiệc kim tuyến', 'sinh-nhat', 'Đen huyền – bạc – vàng nhạt, lấp lánh như dạ tiệc kim tuyến.', ['#0e0e12', '#18181f', '#c0c0c8', '#f0d78c', '#f4f4f6', '#a3a3ad', '#33333d'], ['Charm', 'Raleway'], 'frame', 'boxed', '✶', glow('rgba(240,215,140,.12)', 'rgba(192,192,200,.10)'), 'sparkles', 'piano', '4px'),
  T('sinh-nhat-nhiet-doi', 'Tiệc nhiệt đới', 'sinh-nhat', 'San hô – xanh ngọc, lá cọ và nắng hè sôi động.', ['#fff9ec', '#ffffff', '#ff5a5f', '#00a699', '#2d2a26', '#7a7265', '#ffe3b3'], ['Comfortaa', 'Nunito'], 'polaroid', 'card', '🌴', diag('rgba(0,166,153,.07)'), 'confetti', 'vui-tuoi', '16px'),
  // ---- Thôi nôi (+5) ----
  T('thoi-noi-gau-bong', 'Gấu bông nâu', 'thoi-noi', 'Nâu sữa – cam đào, gấu bông ôm ấp ấm áp.', ['#fbf5ee', '#ffffff', '#a0704c', '#f2b880', '#3f2d20', '#86705f', '#efdcc8'], ['Mali', 'Quicksand'], 'arch', 'card', '🧸', dots('rgba(160,112,76,.12)'), 'balloons', 'hop-nhac', '22px'),
  T('thoi-noi-phi-hanh-gia', 'Phi hành gia nhí', 'thoi-noi', 'Bầu trời đêm, tên lửa và các vì sao cho bé tò mò khám phá.', ['#0f1b3d', '#17264f', '#ffd54f', '#4fc3f7', '#eef3ff', '#a9b8dd', '#2b3d70'], ['Baloo 2', 'Comfortaa'], 'banner', 'boxed', '🚀', dots('rgba(255,255,255,.12)'), 'sparkles', 'vui-tuoi', '16px'),
  T('thoi-noi-vuon-thu', 'Vườn thú vui nhộn', 'thoi-noi', 'Cam – xanh ngọc rộn ràng, các bạn thú đến mừng bé.', ['#f0faf4', '#ffffff', '#ff8a3d', '#2ec4b6', '#1f3a33', '#5a7a70', '#cdeee0'], ['Itim', 'Nunito'], 'polaroid', 'card', '🦁', grid('rgba(46,196,182,.07)'), 'confetti', 'vui-tuoi', '18px'),
  T('thoi-noi-toi-gian', 'Thôi nôi tối giản', 'thoi-noi', 'Xanh xám dịu – hồng đất, bố cục gọn, con số 1 làm điểm nhấn.', ['#faf8f5', '#ffffff', '#7c9a92', '#e8b4a0', '#2f3a37', '#6b7774', '#e6e2dc'], ['Raleway', 'Lexend'], 'split', 'line', '1', 'none', 'confetti', 'piano', '4px'),
  T('thoi-noi-phuc-loc', 'Phúc lộc an khang', 'thoi-noi', 'Đỏ – vàng chữ Phúc, cầu chúc bé bình an, phúc lộc đầy nhà.', ['#7d0f14', '#93161c', '#f7c948', '#ffe39a', '#fff4d8', '#f1d59e', '#c99a3b'], ['Noto Serif Display', 'Be Vietnam Pro'], 'frame', 'boxed', '福', diag('rgba(247,201,72,.07)'), 'sparkles', 'truyen-thong', '6px'),
  // ---- Tân gia (+5) ----
  T('tan-gia-truyen-thong', 'Tân gia truyền thống', 'tan-gia', 'Đỏ – vàng đèn lồng, nhập trạch an khang theo phong tục.', ['#fff4e6', '#fffaf2', '#b3261e', '#d9a441', '#3d1a0f', '#83604a', '#f0d4ad'], ['Prata', 'Be Vietnam Pro'], 'frame', 'boxed', '🏮', diag('rgba(179,38,30,.05)'), 'sparkles', 'truyen-thong', '4px'),
  T('tan-gia-bac-au', 'Bắc Âu tối giản', 'tan-gia', 'Xanh than – gỗ sồi, phong cách Bắc Âu sạch sẽ, tinh gọn.', ['#f7f6f3', '#ffffff', '#2f4858', '#d9a066', '#23313a', '#68767f', '#e3e1db'], ['Lexend', 'Raleway'], 'split', 'line', '⌂', 'none', 'confetti', 'piano', '2px'),
  T('tan-gia-can-ho', 'Căn hộ hiện đại', 'tan-gia', 'Nền tối, xanh ngọc – cam, đường lưới như bản vẽ kiến trúc.', ['#1c2430', '#253041', '#4fd1c5', '#f6ad55', '#edf2f7', '#a0aec0', '#3a475b'], ['Montserrat', 'Lexend'], 'banner', 'card', '🏙️', grid('rgba(79,209,197,.06)'), 'confetti', 'vui-tuoi', '12px'),
  T('tan-gia-de-thuong', 'Nhà mới dễ thương', 'tan-gia', 'Hồng san hô – xanh lá nhạt, ngôi nhà nhỏ xinh xắn.', ['#fff7f0', '#ffffff', '#f28482', '#84a59d', '#3d2c2a', '#86706b', '#fbdcd0'], ['Itim', 'Quicksand'], 'polaroid', 'card', '🏡', dots('rgba(242,132,130,.12)'), 'balloons', 'hop-nhac', '20px'),
  T('tan-gia-biet-thu', 'Biệt thự sang trọng', 'tan-gia', 'Xanh lục bảo – vàng đồng, đẳng cấp và bề thế.', ['#10231c', '#173227', '#d6b46a', '#efe0b5', '#f4eedf', '#c4b996', '#2e4a3d'], ['Cormorant Garamond', 'Lora'], 'center', 'boxed', '◆', glow('rgba(214,180,106,.14)', 'rgba(239,224,181,.06)'), 'sparkles', 'piano', '4px'),
  // ---- Khai trương (+5) ----
  T('khai-truong-hanh-thong', 'Vạn sự hanh thông', 'khai-truong', 'Đỏ thắm – vàng kim, lì xì may mắn, buôn may bán đắt.', ['#8f0f12', '#a3161a', '#ffd54a', '#ffefa8', '#fff6dc', '#f3d79a', '#d1a23b'], ['Noto Serif Display', 'Be Vietnam Pro'], 'frame', 'boxed', '🧧', diag('rgba(255,213,74,.07)'), 'confetti', 'truyen-thong', '4px'),
  T('khai-truong-ca-phe', 'Quán cà phê mộc', 'khai-truong', 'Nâu cà phê – kem sữa, mộc mạc và thân thiện.', ['#f3ece3', '#fbf7f1', '#6f4e37', '#c8a27a', '#3a2a1e', '#7d6a58', '#e1d2c0'], ['Alegreya', 'Nunito'], 'polaroid', 'card', '☕', dots('rgba(111,78,55,.10)'), 'confetti', 'hop-nhac', '12px'),
  T('khai-truong-spa', 'Spa & thẩm mỹ', 'khai-truong', 'Hồng đất – be nhẹ nhàng, thư thái cho spa, salon, thẩm mỹ viện.', ['#f8f3f0', '#ffffff', '#b48a78', '#e8cfc4', '#3f2f2a', '#85716a', '#eadbd3'], ['Charm', 'Raleway'], 'arch', 'line', '❀', glow('rgba(232,207,196,.45)', 'rgba(180,138,120,.12)'), 'petals', 'piano', '18px'),
  T('khai-truong-cong-nghe', 'Công nghệ hiện đại', 'khai-truong', 'Nền tối, xanh neon – tím, lưới số cho doanh nghiệp công nghệ.', ['#0b1220', '#111b2e', '#38bdf8', '#a78bfa', '#e6edf7', '#94a3b8', '#1e2b45'], ['Lexend', 'Lexend'], 'split', 'card', '⚙', grid('rgba(56,189,248,.06)'), 'sparkles', 'vui-tuoi', '10px'),
  T('khai-truong-thoi-trang', 'Shop thời trang', 'khai-truong', 'Đen – trắng – đỏ son, phong cách tạp chí thời trang.', ['#ffffff', '#f6f6f6', '#111111', '#e11d48', '#111111', '#666666', '#e5e5e5'], ['Josefin Sans', 'Raleway'], 'banner', 'line', '✦', 'none', 'confetti', 'vui-tuoi', '0px'),
  // ---- Mừng thọ (+5) ----
  T('mung-tho-90', 'Thượng thọ 90', 'mung-tho', 'Đỏ thẫm – vàng, chữ Thọ trang nghiêm mừng thượng thọ.', ['#6e0f12', '#821519', '#e9c46a', '#ffe8a3', '#fff3d6', '#ecd3a0', '#b98a35'], ['Noto Serif Display', 'Lora'], 'center', 'boxed', '壽', diag('rgba(233,196,106,.07)'), 'sparkles', 'truyen-thong', '4px'),
  T('mung-tho-tung-hac', 'Tùng hạc diên niên', 'mung-tho', 'Xanh tùng – nâu mực trên giấy dó, thanh tao như tranh thủy mặc.', ['#f3f1e8', '#fbfaf4', '#2f4f3e', '#b8925a', '#25302a', '#66705f', '#ddd8c4'], ['Prata', 'Alegreya'], 'frame', 'line', '鶴', dots('rgba(47,79,62,.08)'), 'petals', 'truyen-thong', '2px'),
  T('mung-tho-dao-tien', 'Đào tiên chúc thọ', 'mung-tho', 'Hồng đào – cam ấm, trái đào tiên chúc phúc trường thọ.', ['#fff3ee', '#ffffff', '#d9534f', '#f4a261', '#4a2421', '#8f625b', '#f6d5c8'], ['Charm', 'Be Vietnam Pro'], 'arch', 'card', '🍑', glow('rgba(244,162,97,.25)', 'rgba(217,83,79,.12)'), 'petals', 'truyen-thong', '16px'),
  T('mung-tho-hien-dai', 'Mừng thọ hiện đại', 'mung-tho', 'Xanh navy – vàng, bố cục hiện đại, gọn gàng mà vẫn trang trọng.', ['#f6f4ef', '#ffffff', '#1e3a5f', '#c9a227', '#1b2a3d', '#5f6b7a', '#e2ddd1'], ['Lexend', 'Raleway'], 'split', 'line', '寿', 'none', 'sparkles', 'piano', '4px'),
  T('mung-tho-song-tho', 'Song thọ ông bà', 'mung-tho', 'Tím than – vàng kim quý phái, mừng thọ cả ông và bà.', ['#2b1433', '#3a1c45', '#e6c068', '#f3dfa2', '#f7eefa', '#c9b3d1', '#57355f'], ['Cormorant Garamond', 'Lora'], 'frame', 'boxed', '❋', glow('rgba(230,192,104,.14)', 'rgba(243,223,162,.06)'), 'sparkles', 'truyen-thong', '6px'),
  // ---- Tốt nghiệp (+5) ----
  T('tot-nghiep-thac-si', 'Thạc sĩ / Tiến sĩ', 'tot-nghiep', 'Xanh đêm – vàng kim, trang trọng cho lễ nhận học vị.', ['#101826', '#182235', '#c9a54c', '#e8d9a8', '#f1f3f7', '#a9b1c2', '#2c3a55'], ['Cormorant Garamond', 'Lexend'], 'frame', 'boxed', '🎓', diag('rgba(201,165,76,.06)'), 'sparkles', 'piano', '4px'),
  T('tot-nghiep-tre-trung', 'Tốt nghiệp trẻ trung', 'tot-nghiep', 'Cam – xanh dương rực rỡ, năng động tuổi trẻ.', ['#fff9f0', '#ffffff', '#ff6b35', '#3a86ff', '#22223b', '#6b6a80', '#ffe1c7'], ['Comfortaa', 'Nunito'], 'banner', 'card', '🎉', dots('rgba(255,107,53,.12)'), 'confetti', 'vui-tuoi', '18px'),
  T('tot-nghiep-toi-gian', 'Tốt nghiệp tối giản', 'tot-nghiep', 'Xanh mòng két – xám đá, tối giản và chuyên nghiệp.', ['#f5f5f4', '#ffffff', '#0f766e', '#a8a29e', '#1c1917', '#57534e', '#e7e5e4'], ['Raleway', 'Lexend'], 'split', 'line', '—', 'none', 'confetti', 'piano', '0px'),
  T('tot-nghiep-mam-non', 'Bé tốt nghiệp mầm non', 'tot-nghiep', 'Hồng – xanh trời đáng yêu cho bé ra trường mầm non.', ['#f2f9ff', '#ffffff', '#ff7aa2', '#5ec8f2', '#283a52', '#62748c', '#d4ebfb'], ['Itim', 'Quicksand'], 'polaroid', 'card', '🎒', dots('rgba(94,200,242,.14)'), 'balloons', 'vui-tuoi', '22px'),
  T('tot-nghiep-co-dien', 'Học viện cổ điển', 'tot-nghiep', 'Nâu da – vàng đồng trên giấy cũ, phong cách học viện cổ điển.', ['#f4ecdc', '#fbf6eb', '#5a2e1b', '#b8893b', '#2e1d12', '#76604c', '#dfcdab'], ['Playfair Display', 'Alegreya'], 'center', 'boxed', '📜', dots('rgba(90,46,27,.08)'), 'sparkles', 'piano', '6px'),
  // ---- Đầy tháng (+5) ----
  T('day-thang-trang-ram', 'Trăng rằm dịu dàng', 'day-thang', 'Xanh đêm – vàng trăng, ngôi sao nhỏ ru bé ngủ ngoan.', ['#1b2347', '#243063', '#ffe9a8', '#b9c7ff', '#f4f6ff', '#b6bde0', '#36437e'], ['Mali', 'Quicksand'], 'center', 'card', '🌙', dots('rgba(255,255,255,.14)'), 'sparkles', 'hop-nhac', '18px'),
  T('day-thang-vit-vang', 'Vịt vàng ngộ nghĩnh', 'day-thang', 'Vàng tươi – xanh nước, chú vịt con ngộ nghĩnh.', ['#fffbea', '#ffffff', '#f4b400', '#4fc3f7', '#3b3420', '#7c735a', '#fbecb0'], ['Itim', 'Nunito'], 'polaroid', 'card', '🐥', dots('rgba(244,180,0,.14)'), 'balloons', 'vui-tuoi', '22px'),
  T('day-thang-cau-vong', 'Pastel cầu vồng', 'day-thang', 'Tím – hồng pastel, cầu vồng nhẹ nhàng cho bé yêu.', ['#fbf7ff', '#ffffff', '#8e7cc3', '#f6b6c8', '#35304a', '#77708f', '#e7defa'], ['Comfortaa', 'Quicksand'], 'arch', 'card', '🌈', glow('rgba(246,182,200,.30)', 'rgba(142,124,195,.16)'), 'hearts', 'hop-nhac', '24px'),
  T('day-thang-truyen-thong', 'Đầy tháng truyền thống', 'day-thang', 'Đỏ – vàng may mắn, cúng mụ đầy tháng theo phong tục.', ['#fff4e2', '#fffaf1', '#c0392b', '#f1c40f', '#41190f', '#8a5d48', '#f1d5a8'], ['Prata', 'Be Vietnam Pro'], 'frame', 'boxed', '🏮', diag('rgba(192,57,43,.05)'), 'confetti', 'truyen-thong', '6px'),
  T('day-thang-toi-gian', 'Đầy tháng tối giản', 'day-thang', 'Xanh lá dịu – vàng mơ, tối giản với con số 30 ngày.', ['#f8f7f4', '#ffffff', '#5b8a72', '#e9c46a', '#26302b', '#66716b', '#e3e2dc'], ['Raleway', 'Lexend'], 'split', 'line', '30', 'none', 'confetti', 'piano', '2px'),
  // ---- Kỷ niệm ngày cưới (+5) ----
  T('ky-niem-50-nam-vang', 'Kỷ niệm 50 năm (vàng)', 'ky-niem', 'Nền nâu đen – vàng ròng cho đám cưới vàng nửa thế kỷ.', ['#1a1408', '#241b0c', '#d4a62a', '#f2d77e', '#f9f1dc', '#c7b483', '#4d3c16'], ['Cormorant Garamond', 'Lora'], 'frame', 'boxed', '50', glow('rgba(212,166,42,.16)', 'rgba(242,215,126,.06)'), 'sparkles', 'piano', '2px'),
  T('ky-niem-1-nam-giay', 'Kỷ niệm 1 năm (giấy)', 'ky-niem', 'Giấy kraft – nâu ấm, ghi dấu năm đầu tiên bên nhau.', ['#efe6d6', '#f8f2e6', '#7a5c3e', '#c49b6c', '#3b2b1d', '#7a6a58', '#dccbb0'], ['Alegreya', 'Nunito'], 'polaroid', 'line', '❤', dots('rgba(122,92,62,.10)'), 'hearts', 'hop-nhac', '4px'),
  T('ky-niem-40-nam-ruby', 'Kỷ niệm 40 năm (hồng ngọc)', 'ky-niem', 'Đỏ hồng ngọc trên nền tối, 40 năm son sắt thủy chung.', ['#2a0a12', '#3b0f1b', '#e0115f', '#f7a8c4', '#fbe9ef', '#d7a3b4', '#5c1a2e'], ['Playfair Display', 'Raleway'], 'center', 'boxed', '40', glow('rgba(224,17,95,.16)', 'rgba(247,168,196,.08)'), 'hearts', 'piano', '6px'),
  T('ky-niem-hoa-hong-do', 'Lãng mạn hoa hồng đỏ', 'ky-niem', 'Hồng đỏ nồng nàn, chữ viết tay lãng mạn như ngày đầu.', ['#fff5f5', '#ffffff', '#b91c1c', '#fca5a5', '#3f1d1d', '#8c5d5d', '#f8d3d3'], ['Great Vibes', 'Lora'], 'arch', 'card', '🌹', glow('rgba(252,165,165,.35)', 'rgba(185,28,28,.10)'), 'petals', 'hop-nhac', '18px'),
  T('ky-niem-hien-dai', 'Kỷ niệm hiện đại', 'ky-niem', 'Xám xanh – hổ phách, biểu tượng vô cực, hiện đại và tinh gọn.', ['#f4f6f8', '#ffffff', '#334155', '#f59e0b', '#0f172a', '#64748b', '#e2e8f0'], ['Lexend', 'Raleway'], 'split', 'line', '∞', 'none', 'confetti', 'piano', '0px'),
]
