import { CalendarDays, UsersRound } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { Link, Route, Routes } from 'react-router'
import { StudentsPage } from '@/features/students/components/students-page'
import { MainLayout } from '@/layouts/main-layout'

const ClassesPage = lazy(async () => ({
  default: (await import('@/features/classes/components/classes-page')).ClassesPage,
}))

const pages = [
  { path: '/', label: 'Students', icon: UsersRound, element: <StudentsPage /> },
  {
    path: '/classes',
    label: 'Classes',
    icon: CalendarDays,
    element: (
      <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">Loading classes...</p>}>
        <ClassesPage />
      </Suspense>
    ),
  },
]

function NotFound() {
  return (
    <section className="mx-auto max-w-6xl">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Page not found</h1>
      <Link to="/" className="mt-4 inline-block text-sm font-medium text-primary underline underline-offset-4">
        Back to Students
      </Link>
    </section>
  )
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout items={pages} />}>
        {pages.map(({ path, element }) => <Route key={path} path={path} element={element} />)}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
