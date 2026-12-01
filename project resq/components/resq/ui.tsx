import { AlertTriangle, FlaskConical, Info, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ACCESS_LABELS, DAMAGE_LABELS } from '@/lib/format'
import type { DamageCategory, PriorityLevel, RecordSource, RoadAccess } from '@/lib/types'

export function Panel({
  title,
  description,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: string
  description?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section className={cn('rounded-xl border bg-card text-card-foreground', className)}>
      {(title || action) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b px-4 py-3 md:px-5">
          <div className="min-w-0">
            {title && <h2 className="text-sm font-semibold text-foreground">{title}</h2>}
            {description && <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={cn('p-4 md:p-5', bodyClassName)}>{children}</div>
    </section>
  )
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string
  description: string
  actions?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-balance text-xl font-semibold tracking-tight text-foreground md:text-2xl">{title}</h1>
        <p className="mt-1 max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function SourceBadge({ source }: { source: RecordSource }) {
  if (source === 'demo') {
    return (
      <span
        className="inline-flex items-center gap-1 rounded border border-warning/40 bg-warning/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-warning"
        title="Hand-authored sample record. Not model output."
      >
        <FlaskConical className="size-3" aria-hidden />
        DEMO
      </span>
    )
  }
  return (
    <span
      className="inline-flex items-center gap-1 rounded border border-primary/40 bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-primary"
      title="Returned by the connected inference service"
    >
      MODEL
    </span>
  )
}

const DAMAGE_STYLES: Record<DamageCategory, string> = {
  none: 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300',
  minor: 'border-yellow-400/30 bg-yellow-400/10 text-yellow-200',
  major: 'border-orange-400/30 bg-orange-400/10 text-orange-300',
  destroyed: 'border-red-400/30 bg-red-400/10 text-red-300',
}

export function DamageBadge({ damage }: { damage: DamageCategory }) {
  return (
    <span className={cn('inline-flex items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-medium', DAMAGE_STYLES[damage])}>
      {DAMAGE_LABELS[damage]}
    </span>
  )
}

const PRIORITY_STYLES: Record<PriorityLevel, string> = {
  Critical: 'border-red-400/40 bg-red-500/15 text-red-300',
  High: 'border-orange-400/40 bg-orange-500/15 text-orange-300',
  Moderate: 'border-sky-400/40 bg-sky-500/15 text-sky-300',
}

export function PriorityBadge({ level }: { level: PriorityLevel }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-0.5 text-xs font-semibold', PRIORITY_STYLES[level])}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {level}
    </span>
  )
}

const ACCESS_STYLES: Record<RoadAccess, string> = {
  open: 'text-emerald-300',
  restricted: 'text-yellow-200',
  blocked: 'text-red-300',
  unknown: 'text-muted-foreground',
}

export function AccessBadge({ access }: { access: RoadAccess }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium', ACCESS_STYLES[access])}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {ACCESS_LABELS[access]}
    </span>
  )
}

export function Notice({
  tone = 'info',
  title,
  children,
  className,
}: {
  tone?: 'info' | 'demo' | 'warning'
  title: string
  children?: React.ReactNode
  className?: string
}) {
  const Icon = tone === 'demo' ? FlaskConical : tone === 'warning' ? AlertTriangle : Info
  const styles = {
    info: 'border-primary/30 bg-primary/5 [&_svg]:text-primary',
    demo: 'border-warning/30 bg-warning/5 [&_svg]:text-warning',
    warning: 'border-destructive/40 bg-destructive/5 [&_svg]:text-destructive',
  }[tone]
  return (
    <div role="note" className={cn('flex gap-3 rounded-lg border px-4 py-3', styles, className)}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0 text-sm">
        <p className="font-medium text-foreground">{title}</p>
        {children && <div className="mt-0.5 leading-relaxed text-muted-foreground">{children}</div>}
      </div>
    </div>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-12 text-center">
      <div className="flex size-10 items-center justify-center rounded-full bg-muted">
        <Icon className="size-5 text-muted-foreground" aria-hidden />
      </div>
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="max-w-sm text-pretty text-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  id,
  className,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: { value: string; label: string }[]
  id: string
  className?: string
}) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full min-w-0 rounded-lg border border-input bg-secondary px-2.5 text-sm text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100)
  return (
    <div className="flex items-center gap-2">
      <div
        className="h-1.5 w-16 overflow-hidden rounded-full bg-muted"
        role="meter"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Confidence"
      >
        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
      <span className="font-mono text-xs tabular-nums text-foreground">{pct}%</span>
    </div>
  )
}
