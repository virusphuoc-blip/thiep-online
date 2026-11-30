import { Link } from 'react-router-dom'
import { Shell } from '../components/Shell'

export default function NotFound({ message }: { message?: string }) {
  return (
    <Shell>
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="text-5xl">💌</div>
        <h1 className="mt-3 text-xl font-bold">{message || 'Không tìm thấy trang'}</h1>
        <Link to="/" className="btn-primary mt-5">
          Về trang chủ
        </Link>
      </div>
    </Shell>
  )
}
