import type { InfoFields } from './infoFields'
import { IMAGE_LIMITS } from '../../lib/image'
import { getCategory, getTemplate } from '../../templates'
import { ImageInput } from '../../components/ImageInput'


export function CardFields({ template, value, onChange, allowLive = true }: { template: string; value: InfoFields; onChange: (patch: Partial<InfoFields>) => void; allowLive?: boolean }) {
  const cat = getCategory(getTemplate(template).category)
  const text = (k: keyof InfoFields, max = 80) => ({
    value: value[k],
    maxLength: max,
    onChange: (e: { target: { value: string } }) => onChange({ [k]: e.target.value }),
  })
  return (
    <div className="space-y-4">
      {cat.couple ? (
        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="label">Tên chú rể *</span>
            <input className="field" placeholder="VD: Minh Anh" {...text('groom', 40)} />
          </label>
          <label>
            <span className="label">Tên cô dâu *</span>
            <input className="field" placeholder="VD: Thu Hà" {...text('bride', 40)} />
          </label>
        </div>
      ) : (
        <label className="block">
          <span className="label">{cat.hostLabel} *</span>
          <input className="field" placeholder={cat.hostPlaceholder} {...text('host')} />
        </label>
      )}
      <label className="block">
        <span className="label">Dòng tiêu đề</span>
        <input className="field" placeholder={cat.taglinePlaceholder} {...text('tagline', 60)} />
      </label>
      <label className="block">
        <span className="label">Ngày giờ sự kiện * (giờ Việt Nam)</span>
        <input className="field" type="datetime-local" value={value.eventAt} onChange={(e) => onChange({ eventAt: e.target.value })} />
      </label>
      <label className="block">
        <span className="label">Tên địa điểm *</span>
        <input className="field" placeholder="VD: Trung tâm tiệc cưới Hoa Sen" {...text('venueName', 100)} />
      </label>
      <label className="block">
        <span className="label">Địa chỉ</span>
        <input className="field" placeholder="Số nhà, đường, quận/huyện, tỉnh/thành" {...text('venueAddress', 200)} />
      </label>
      <label className="block">
        <span className="label">Link Google Maps (không bắt buộc)</span>
        <input className="field" placeholder="https://maps.app.goo.gl/…" {...text('mapUrl', 500)} />
        <span className="hint block">Mở Google Maps → Chia sẻ → Sao chép đường liên kết. Để trống thì hệ thống chỉ đường theo địa chỉ.</span>
      </label>
      <label className="block">
        <span className="label">Lời mời</span>
        <textarea className="field min-h-28" placeholder={cat.defaultMessage} {...text('message', 1000)} />
      </label>
      <ImageInput label="Ảnh đại diện" value={value.avatar} onChange={(avatar) => onChange({ avatar })} kind={IMAGE_LIMITS.avatar} round />
      {allowLive && <label className="block">
        <span className="label">Link livestream (YouTube / Facebook Live)</span>
        <input className="field" placeholder="https://www.youtube.com/live/…" {...text('liveUrl', 500)} />
        <span className="hint block">Thiệp sẽ hiện nút “Xem trực tiếp” cho khách ở xa.</span>
      </label>}
    </div>
  )
}
