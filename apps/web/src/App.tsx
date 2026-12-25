import { UsersRound } from 'lucide-react'
import { StudentsPage } from '@/features/students/components/students-page'

export default function App() {
  return (
    <div className="min-h-dvh bg-background text-foreground md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex items-center justify-between gap-4 bg-sidebar px-4 py-4 text-sidebar-foreground sm:px-6 md:sticky md:top-0 md:h-dvh md:flex-col md:items-stretch md:justify-start md:gap-9 md:px-4 md:py-7">
        <a href="/" className="flex items-center gap-2.5 rounded-md font-semibold tracking-tight md:px-2">
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">D</span>
          DojoManager
        </a>
        <nav aria-label="Main navigation">
          <a
            href="/"
            aria-current="page"
            className="flex items-center gap-2.5 rounded-lg bg-sidebar-accent px-3 py-2.5 text-sm font-medium text-sidebar-accent-foreground"
          >
            <UsersRound aria-hidden="true" className="size-4 shrink-0" />
            Students
          </a>
        </nav>
      </aside>

      <main className="min-w-0 px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
        <StudentsPage />
      </main>
    </div>
  )
}
