import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { TemplateThumb } from '../components/TemplateThumb'
import { applySeo } from '../lib/seo'
import { allTemplates } from '../templates'
import { usePlatformConfig } from '../lib/usePlatformConfig'

const FEATURES = [
  ['💌', '100 mẫu thiệp', 'Cưới, hỏi, sinh nhật, thôi nôi, đầy tháng, tân gia, khai trương, mừng thọ, tốt nghiệp, kỷ niệm ngày cưới.'],
  ['⏳', 'Đếm ngược & lịch', 'Đồng hồ đếm ngược, nút thêm vào Google Calendar.'],
  ['📍', 'Chỉ đường & mã QR', 'Mở Google Maps, mã QR địa điểm và mã QR thiệp tải PNG để in.'],
  ['✅', 'RSVP & check-in', 'Khách xác nhận tham dự, nhận mã QR riêng để điểm danh khi vào tiệc.'],
  ['🖼️', 'Album & câu chuyện', 'Tối đa 12 ảnh, dòng thời gian câu chuyện tình yêu.'],
  ['🎁', 'Mừng online & quà', 'Mã VietQR mừng cưới, danh sách quà mong muốn tránh trùng.'],
  ['🎶', 'Nhạc & hiệu ứng', 'Nhạc nền miễn phí bản quyền, pháo giấy / hoa rơi khi mở thiệp.'],
  ['🔗', 'Chia sẻ nhanh', 'Zalo, Facebook, Messenger, sao chép link – xem trực tiếp livestream.'],
]

export default function Home() {
  const { disabled } = usePlatformConfig()
  useEffect(() => {
    applySeo({
      title: 'Thiệp Online – Tạo thiệp cưới, thiệp mời online miễn phí',
      description: 'Tự tạo thiệp cưới, thiệp mời online đẹp với 100 mẫu: đếm ngược, chỉ đường Google Maps, mã QR, xác nhận tham dự RSVP, sổ lưu bút, mừng cưới VietQR.',
    })
  }, [])
  return (
    <Shell>
      <section className="bg-gradient-to-b from-pink-50 to-transparent px-4 pb-10 pt-12 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-pink-700">Thiệp cưới · Thiệp mời online</p>
        <h1 className="mx-auto mt-3 max-w-2xl text-3xl font-extrabold leading-tight text-stone-900 sm:text-5xl">
          Tạo thiệp online đẹp lung linh trong <span className="text-pink-700">5 phút</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-stone-600">
          Chọn mẫu, nhập thông tin, nhận ngay link riêng và mã QR để gửi khách mời. Khách xác nhận tham dự, gửi lời chúc, xem chỉ đường – tất cả trên điện thoại.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/quan-ly/tao" className="btn-primary !px-6 !py-3 !text-base">
            Tạo thiệp ngay
          </Link>
          <Link to="/mau" className="btn-ghost !px-6 !py-3 !text-base">
            Xem 100 mẫu
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {FEATURES.map(([icon, title, desc]) => (
            <div key={title} className="card">
              <div className="text-2xl">{icon}</div>
              <div className="mt-1 font-semibold">{title}</div>
              <p className="mt-1 text-xs text-stone-600">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-5xl px-4">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-bold">Mẫu nổi bật</h2>
          <Link to="/mau" className="text-sm font-semibold text-pink-700">
            Xem tất cả →
          </Link>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
          {allTemplates().filter((t, i) => i % 3 === 0 && !disabled.includes(t.id)).map((t) => (
            <Link key={t.id} to={`/mau/${t.id}`} className="block">
              <TemplateThumb t={t} />
              <div className="mt-1 text-center text-xs font-medium">{t.name}</div>
            </Link>
          ))}
        </div>
      </section>
    </Shell>
  )
}
