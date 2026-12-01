import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { logout } from '../auth/actions'
import { APP_NAME, COPYRIGHT, VERSION } from '../version'

export function Footer() {
  return (
    <footer className="mt-12 border-t border-stone-200 bg-white px-4 py-6 text-center text-xs text-stone-500">
      <p>{COPYRIGHT}</p>
      <p className="mt-1">
        Liên hệ: <a href="mailto:lienhe@vhphuoc.io.vn" className="underline">lienhe@vhphuoc.io.vn</a>
      </p>
      <p className="mt-1">
        {APP_NAME} v{VERSION}
      </p>
    </footer>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const { user, isPlatformAdmin } = useAuth()
  const nav = ({ isActive }: { isActive: boolean }) => `rounded-md px-2 py-1 ${isActive ? 'bg-pink-50 text-pink-800' : 'text-stone-600 hover:text-stone-900'}`
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-2.5">
          <Link to="/" className="flex items-center gap-1.5 font-bold text-pink-800">
            <span className="text-xl">💌</span>
            <span className="font-script text-2xl leading-none">{APP_NAME}</span>
          </Link>
          <nav className="ml-auto flex items-center gap-1 text-sm font-medium">
            <NavLink to="/mau" className={nav}>
              Mẫu
            </NavLink>
            {user ? (
              <>
                <NavLink to="/quan-ly" className={nav}>
                  Thiệp của tôi
                </NavLink>
                {isPlatformAdmin && (
                  <NavLink to="/quan-tri" className={nav}>
                    Quản trị
                  </NavLink>
                )}
                <button type="button" className="rounded-md px-2 py-1 text-stone-500 hover:text-stone-900" onClick={() => logout()}>
                  Thoát
                </button>
              </>
            ) : (
              <NavLink to="/dang-nhap" className="btn-primary !px-3 !py-1.5">
                Đăng nhập
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
