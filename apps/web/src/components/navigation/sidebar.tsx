import type { LucideIcon } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { cn } from '@/lib/utils'

interface SidebarProps {
  items: readonly { path: string; label: string; icon: LucideIcon }[]
}

export function Sidebar({ items }: SidebarProps) {
  return (
    <aside className="flex flex-wrap items-center justify-between gap-4 bg-sidebar px-4 py-4 text-sidebar-foreground sm:px-6 md:sticky md:top-0 md:h-dvh md:flex-col md:flex-nowrap md:items-stretch md:justify-start md:gap-9 md:px-4 md:py-7">
      <Link to="/" className="flex items-center gap-2.5 rounded-md font-semibold tracking-tight md:px-2">
        <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">D</span>
        DojoManager
      </Link>
      <nav aria-label="Main navigation" className="flex flex-wrap gap-1 md:flex-col">
        {items.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end
            className={({ isActive }) => cn(
              'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              isActive && 'bg-sidebar-accent text-sidebar-accent-foreground',
            )}
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
