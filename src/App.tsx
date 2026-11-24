import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router'
import HomePage from '@/pages/HomePage'
import ResumePage from '@/pages/ResumePage'

const Admin = lazy(() => import('@/pages/admin/AdminPage'))

function NotFoundPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="mt-3 text-stone-700">The page you requested does not exist.</p>
      <p className="mt-5">
        <Link to="/" className="font-medium underline underline-offset-4">
          Return to portfolio
        </Link>
      </p>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/resume" element={<ResumePage />} />
        {['/admin', '/admin/login'].map((path) => (
          <Route
            key={path}
            path={path}
            element={
              <Suspense fallback={<p className="p-6 text-sm">Loading admin…</p>}>
                <Admin />
              </Suspense>
            }
          />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
