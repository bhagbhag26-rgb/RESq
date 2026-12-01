'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Building2,
  FileText,
  LayoutDashboard,
  Map as MapIcon,
  ScanSearch,
  Siren,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useResq } from './store'
import { Logo } from './logo'

export const NAV_ITEMS = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/mission-analysis', label: 'Mission Analysis', icon: ScanSearch },
  { href: '/damage-assessment', label: 'Damage Assessment', icon: Building2 },
  { href: '/priorities', label: 'Emergency Priorities', icon: Siren },
  { href: '/map', label: 'Geospatial Map', icon: MapIcon },
  { href: '/reports', label: 'Reports', icon: FileText },
]

export function SidebarNav() {
  const pathname = usePathname()
  const { inferenceConnected, ranked } = useResq()
  const critical = ranked.filter((r) => r.level === 'Critical').length

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link href="/" className="flex items-center gap-2.5 rounded-md focus-visible:ring-3 focus-visible:ring-ring/50">
          <Logo />
          <div className="leading-tight">
            <p className="text-sm font-semibold text-foreground">ResQ AI</p>
            <p className="text-[11px] text-muted-foreground">Disaster Intelligence</p>
          </div>
        </Link>
      </div>

      <nav aria-label="Main" className="flex-1 px-3 py-2">
        <p className="px-2 pb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">Command</p>
        <ul className="flex flex-col gap-0.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                    active
                      ? 'bg-sidebar-accent font-medium text-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-foreground',
                  )}
                >
                  <Icon className={cn('size-4', active ? 'text-primary' : 'text-muted-foreground')} aria-hidden />
                  <span className="flex-1">{label}</span>
                  {href === '/priorities' && critical > 0 && (
                    <span className="rounded-full bg-red-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-red-300">
                      {critical}
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="m-3 rounded-lg border border-sidebar-border bg-background/40 p-3">
        <p className="text-xs font-medium text-foreground">Inference service</p>
        <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <span
            className={cn('size-2 rounded-full', inferenceConnected ? 'bg-success' : 'bg-warning')}
            aria-hidden
          />
          {inferenceConnected ? 'Connected' : 'Not connected — demo mode'}
        </p>
      </div>
    </div>
  )
}
