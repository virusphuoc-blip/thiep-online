import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Shell } from '../../components/Shell'
import { Alert } from '../../components/ui'
import { errMsg } from '../../lib/errors'
import { useAuth } from '../../auth/useAuth'
import { createCard, ensureUser, type CardInput } from '../../lib/db'
import { useOwnerPlan } from '../../lib/usePlans'
import { canCreateCard } from '../../lib/plans'
import { CardLimitNotice } from '../../components/PlanBits'
import { slugify } from '../../lib/slug'
import { TEMPLATES, getCategory, getTemplate } from '../../templates'
import { usePlatformConfig } from '../../lib/usePlatformConfig'
import { displayNames } from '../../card/names'
import { CardFields } from './CardFields'
import { infoErrors, type InfoFields } from './infoFields'
import { SlugField, type SlugState } from './SlugField'
import { TemplatePicker } from './TemplatePicker'
import { SoloFront } from '../../card/CardFront'
import { sampleCard } from '../../templates/samples'

const EMPTY: InfoFields = { groom: '', bride: '', host: '', tagline: '', eventAt: '', venueName: '', venueAddress: '', mapUrl: '', message: '', avatar: '', liveUrl: '' }

export default function CreateCard() {
  const { user } = useAuth()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const initial = TEMPLATES.some((t) => t.id === params.get('mau')) ? String(params.get('mau')) : ''
  const [stepRaw, setStep] = useState(initial ? 2 : 1)
  const [template, setTemplate] = useState(initial)
  const [info, setInfo] = useState<InfoFields>(EMPTY)
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [slugState, setSlugState] = useState<SlugState>('idle')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const { disabled } = usePlatformConfig()
  const owner = useOwnerPlan(user?.uid)
  const [count, setCount] = useState<number | null>(null)
  useEffect(() => {
    if (user) ensureUser(user).then((a) => setCount(a.cardCount)).catch(() => setCount(0))
  }, [user])
  const limited = count !== null && !owner.loading && !canCreateCard(owner.plan, owner.plans, count)
  const templateOff = !!template && disabled.includes(template)
  const t = template && !templateOff ? getTemplate(template) : null
  const cat = t ? getCategory(t.category) : null
  const step = t ? stepRaw : 1

  const title = useMemo(() => (template ? displayNames({ template, groom: info.groom.trim(), bride: info.bride.trim(), host: info.host.trim(), title: '' }).main : ''), [template, info])

  const autoSlug = cat?.couple ? slugify(`${info.groom} ${info.bride}`) : slugify(info.host)
  const slugValue = slugTouched ? slug : autoSlug

  const preview = useMemo(() => {
    if (!t) return null
    const c = sampleCard(t.id).card
    const pick = (v: string, d: string) => v.trim() || d
    return {
      ...c,
      groom: pick(info.groom, c.groom),
      bride: pick(info.bride, c.bride),
      host: pick(info.host, c.host),
      tagline: pick(info.tagline, c.tagline),
      eventAt: info.eventAt || c.eventAt,
      venueName: pick(info.venueName, c.venueName),
      venueAddress: pick(info.venueAddress, c.venueAddress),
      avatar: info.avatar || c.avatar,
      slug: slugValue || c.slug,
    }
  }, [t, info, slugValue])

  const onSlugState = useCallback((s: SlugState) => setSlugState(s), [])

  const submit = async () => {
    if (!user || !t || !cat || limited) return
    const e = infoErrors(info, cat.couple)
    if (e) return setErr(e)
    if (slugState !== 'ok') return setErr('Tên link chưa hợp lệ hoặc đã có người dùng.')
    setBusy(true)
    setErr('')
    try {
      const input: CardInput = {
        ...info,
        groom: cat.couple ? info.groom.trim() : '',
        bride: cat.couple ? info.bride.trim() : '',
        host: cat.couple ? '' : info.host.trim(),
        message: info.message.trim() || cat.defaultMessage,
        title: title.slice(0, 120),
        slug: slugValue,
        template: t.id,
        color: '',
        font: '',
        effects: owner.features.effects,
        liveUrl: owner.features.live ? info.liveUrl : '',
        music: t.music,
        bank: { bin: '', accountNo: '', accountName: '' },
      }
      const id = await createCard(user, input)
      nav(`/quan-ly/thiep/${id}?moi=1`, { replace: true })
    } catch (e) {
      setErr(errMsg(e))
      setBusy(false)
    }
  }

  return (
    <Shell>
      <div className="mx-auto max-w-2xl px-4 py-6">
        <Link to="/quan-ly" className="text-sm text-stone-500">
          ← Thiệp của tôi
        </Link>
        <h1 className="mt-1 text-2xl font-bold">Tạo thiệp mới</h1>
        {limited && <CardLimitNotice max={owner.plans.freeMaxCards} />}
        <ol className="mt-3 flex gap-2 text-xs font-semibold">
          {['Chọn mẫu', 'Thông tin'].map((s, i) => (
            <li key={s} className={`flex-1 rounded-full px-3 py-1.5 text-center ${step === i + 1 ? 'bg-pink-700 text-white' : 'bg-stone-100 text-stone-500'}`}>
              {i + 1}. {s}
            </li>
          ))}
        </ol>

        {step === 1 && (
          <div className="card mt-4">
            {templateOff && <Alert kind="warn">Mẫu này đang tạm ngưng, vui lòng chọn mẫu khác.</Alert>}
            <TemplatePicker value={t ? template : ''} onChange={setTemplate} />
            <div className="mt-4 flex items-center justify-between gap-2">
              {t ? (
                <Link to={`/mau/${template}`} target="_blank" className="text-sm font-semibold text-pink-700">
                  Xem thử mẫu ↗
                </Link>
              ) : (
                <span className="text-sm text-stone-500">Chọn 1 mẫu để tiếp tục</span>
              )}
              <button type="button" className="btn-primary" disabled={!t} onClick={() => setStep(2)}>
                Tiếp tục →
              </button>
            </div>
          </div>
        )}

        {step === 2 && t && (
          <div className="card mt-4 space-y-4">
            <div className="flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2 text-sm">
              <span>
                Mẫu: <b>{t.name}</b>
              </span>
              <button type="button" className="font-semibold text-pink-700" onClick={() => setStep(1)}>
                Đổi mẫu
              </button>
            </div>
            {preview && (
              <div data-testid="create-preview">
                <p className="label">Xem trước mặt thiệp</p>
                <div className="overflow-hidden rounded-xl border border-stone-200">
                  <SoloFront card={preview} clock={owner.features.countdown} />
                </div>
              </div>
            )}
            <CardFields allowLive={owner.features.live} template={template} value={info} onChange={(p) => setInfo((v) => ({ ...v, ...p }))} />
            <SlugField
              value={slugValue}
              onChange={(v) => {
                setSlugTouched(true)
                setSlug(v)
              }}
              onState={onSlugState}
              eventAt={info.eventAt}
            />
            {err && <Alert kind="error">{err}</Alert>}
            <button type="button" className="btn-primary w-full !py-3 !text-base" disabled={busy} onClick={submit}>
              {busy ? 'Đang tạo…' : 'Tạo thiệp'}
            </button>
            <p className="hint text-center">Album ảnh, câu chuyện, mừng cưới online, quà mong muốn… thêm ở bước tiếp theo.</p>
          </div>
        )}
      </div>
    </Shell>
  )
}
