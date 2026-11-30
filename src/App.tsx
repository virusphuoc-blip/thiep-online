import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { RequireAuth } from './components/RequireAuth'
import { Spinner } from './components/ui'
import Home from './pages/Home'

const Templates = lazy(() => import('./pages/Templates'))
const TemplatePreview = lazy(() => import('./pages/TemplatePreview'))
const AuthPage = lazy(() => import('./pages/AuthPage'))
const PublicCard = lazy(() => import('./pages/PublicCard'))
const MyCards = lazy(() => import('./pages/dashboard/MyCards'))
const CreateCard = lazy(() => import('./pages/dashboard/CreateCard'))
const Editor = lazy(() => import('./pages/dashboard/Editor'))
const Admin = lazy(() => import('./pages/admin/Admin'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<Spinner full />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/mau" element={<Templates />} />
            <Route path="/mau/:id" element={<TemplatePreview />} />
            <Route path="/dang-nhap" element={<AuthPage mode="login" />} />
            <Route path="/dang-ky" element={<AuthPage mode="register" />} />
            <Route path="/t/:slug" element={<PublicCard />} />
            <Route path="/quan-ly" element={<RequireAuth><MyCards /></RequireAuth>} />
            <Route path="/quan-ly/tao" element={<RequireAuth><CreateCard /></RequireAuth>} />
            <Route path="/quan-ly/thiep/:id" element={<RequireAuth><Editor /></RequireAuth>} />
            <Route path="/quan-tri" element={<RequireAuth admin><Admin /></RequireAuth>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}
