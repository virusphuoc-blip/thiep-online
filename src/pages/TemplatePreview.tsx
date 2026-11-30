import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CardView, type CardActions } from '../card/CardView'
import { sampleCard } from '../templates/samples'
import { getTemplate, hasTemplate, isTemplateAvailable } from '../templates'
import { applySeo } from '../lib/seo'
import NotFound from './NotFound'
import { usePlatformConfig } from '../lib/usePlatformConfig'

export default function TemplatePreview() {
  const { id = '' } = useParams()
  usePlatformConfig()
  const exists = hasTemplate(id, true)
  useEffect(() => {
    if (exists) applySeo({ title: `Mẫu “${getTemplate(id).name}” – Thiệp Online`, description: getTemplate(id).description })
  }, [id, exists])
  if (!exists) return <NotFound />
  return <Preview key={id} id={id} />
}

function Preview({ id }: { id: string }) {
  const [data] = useState(() => sampleCard(id))
  const [extras, setExtras] = useState(data.extras)
  usePlatformConfig()
  const actions: CardActions = {
    submitRsvp: async (r) => {
      if (r.wish) setExtras((x) => x && { ...x, wishes: [{ id: String(Date.now()), name: r.name, text: r.wish }, ...x.wishes] })
      return `mau${Date.now()}`
    },
    claimGift: async (gid, name) => setExtras((x) => x && { ...x, gifts: x.gifts.map((g) => (g.id === gid ? { ...g, claimed: true, claimedBy: name } : g)) }),
    addSong: async () => {},
  }
  return (
    <div>
      <div className="sticky top-0 z-[65] flex items-center gap-2 bg-stone-900 px-3 py-2 text-sm text-white">
        <Link to="/mau" className="opacity-80">
          ← Mẫu
        </Link>
        <span className="truncate font-semibold">Xem thử: {getTemplate(id).name}</span>
        {!isTemplateAvailable(id) ? (
          <span className="ml-auto shrink-0 rounded-md bg-stone-700 px-3 py-1 text-xs">Mẫu tạm ngưng</span>
        ) : (
          <Link to={`/quan-ly/tao?mau=${id}`} className="ml-auto shrink-0 rounded-md bg-pink-600 px-3 py-1 font-semibold">
            Dùng mẫu này
          </Link>
        )}
      </div>
      <CardView key={id} card={data.card} extras={extras} actions={actions} />
    </div>
  )
}
