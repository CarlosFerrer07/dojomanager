import type { ComponentProps } from 'react'
import { Outlet } from 'react-router'
import { Sidebar } from '@/components/navigation/sidebar'

export function MainLayout({ items }: ComponentProps<typeof Sidebar>) {
  return (
    <div className="min-h-dvh bg-background text-foreground md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <Sidebar items={items} />
      <main className="min-w-0 px-4 py-8 sm:px-8 sm:py-12 lg:px-12">
        <Outlet />
      </main>
    </div>
  )
}
