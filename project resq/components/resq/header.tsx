'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Bell, CalendarDays, Menu } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useResq } from './store'
import { Logo } from './logo'
import { PriorityBadge, SourceBadge } from './ui'

function CurrentDate() {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => {
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex">
      <CalendarDays className="size-3.5" aria-hidden />
      {now ? (
        <time dateTime={now.toISOString()}>
          {now.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
        </time>
      ) : (
        <span className="inline-block h-3 w-24 animate-pulse rounded bg-muted" aria-hidden />
      )}
    </span>
  )
}

function Notifications() {
  const { ranked } = useResq()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const critical = ranked.filter((r) => r.level === 'Critical')

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`Notifications: ${critical.length} critical priority zones`}
        className="relative flex size-9 items-center justify-center rounded-lg border bg-secondary text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 outline-none"
      >
        <Bell className="size-4" aria-hidden />
        {critical.length > 0 && (
          <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-red-500 font-mono text-[10px] font-bold text-white">
            {critical.length}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-[1200] w-80 max-w-[calc(100vw-2rem)] rounded-xl border bg-popover p-2 shadow-2xl">
          <p className="px-2 pb-2 pt-1 text-xs font-medium text-muted-foreground">
            Critical priority zones (calculated from current records)
          </p>
          {critical.length === 0 ? (
            <p className="px-2 py-4 text-center text-sm text-muted-foreground">No critical zones.</p>
          ) : (
            <ul className="flex max-h-72 flex-col gap-1 overflow-y-auto">
              {critical.map((r) => (
                <li key={r.id}>
                  <Link
                    href="/priorities"
                    onClick={() => setOpen(false)}
                    className="flex flex-col gap-1 rounded-lg px-2 py-2 hover:bg-accent"
                  >
                    <span className="flex items-center gap-2">
                      <SourceBadge source={r.source} />
                      <span className="truncate text-sm font-medium text-foreground">{r.zoneName}</span>
                    </span>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      <PriorityBadge level={r.level} /> Score {r.score.toFixed(1)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

export function Header({ onOpenNav }: { onOpenNav: () => void }) {
  const { inferenceConnected, includeDemo, setIncludeDemo, missions } = useResq()

  return (
    <header className="sticky top-0 z-[1000] flex h-16 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur md:px-6">
      <button
        type="button"
        onClick={onOpenNav}
        className="flex size-9 items-center justify-center rounded-lg border bg-secondary text-muted-foreground hover:text-foreground lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="size-4" />
      </button>
      <div className="flex items-center gap-2 lg:hidden">
        <Logo />
        <span className="text-sm font-semibold">ResQ AI</span>
      </div>

      <div className="hidden min-w-0 items-center gap-2 lg:flex">
        <span
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium',
            inferenceConnected
              ? 'border-success/40 bg-success/10 text-success'
              : 'border-warning/40 bg-warning/10 text-warning',
          )}
        >
          <span className="size-1.5 rounded-full bg-current" aria-hidden />
          {inferenceConnected ? 'Inference connected' : 'Demo mode'}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {missions.length} mission{missions.length === 1 ? '' : 's'} loaded
        </span>
      </div>

      <div className="ml-auto flex items-center gap-3">
        <CurrentDate />
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={includeDemo}
            onChange={(e) => setIncludeDemo(e.target.checked)}
            className="size-4 accent-[var(--primary)]"
          />
          <span className="hidden sm:inline">Show DEMO records</span>
          <span className="sm:hidden">DEMO</span>
        </label>
        <Notifications />
      </div>
    </header>
  )
}
