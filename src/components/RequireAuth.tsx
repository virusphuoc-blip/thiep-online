import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { firebaseConfigured } from '../lib/firebase'
import { Shell } from './Shell'
import { Spinner } from './ui'

export function NotConfigured() {
  return (
    <Shell>
      <div className="mx-auto max-w-lg px-4 py-12">
        <div className="card text-center">
          <div className="text-4xl">🛠️</div>
          <h1 className="mt-2 text-xl font-bold">Hệ thống đang được cấu hình</h1>
          <p className="mt-2 text-sm text-stone-600">
            Đăng ký, đăng nhập và tạo thiệp sẽ hoạt động ngay sau khi chủ nền tảng kết nối Firebase. Trong lúc chờ, bạn có thể xem trước 100 mẫu thiệp.
          </p>
          <Link to="/mau" className="btn-primary mt-4">
            Xem 100 mẫu thiệp
          </Link>
        </div>
      </div>
    </Shell>
  )
}

export function RequireAuth({ children, admin }: { children: ReactNode; admin?: boolean }) {
  const { user, loading, isPlatformAdmin } = useAuth()
  const loc = useLocation()
  if (!firebaseConfigured) return <NotConfigured />
  if (loading) return <Spinner full />
  if (!user) return <Navigate to={`/dang-nhap?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  if (admin && !isPlatformAdmin)
    return (
      <Shell>
        <div className="mx-auto max-w-md px-4 py-12 text-center">
          <h1 className="text-xl font-bold">Không có quyền truy cập</h1>
          <p className="mt-2 text-sm text-stone-600">Trang quản trị nền tảng chỉ dành cho chủ nền tảng (đăng nhập bằng Google).</p>
          <Link to="/quan-ly" className="btn-primary mt-4">
            Về thiệp của tôi
          </Link>
        </div>
      </Shell>
    )
  return <>{children}</>
}
