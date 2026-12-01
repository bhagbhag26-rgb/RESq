'use client'

import Link from 'next/link'
import { ArrowRight, Siren } from 'lucide-react'
import { useResq } from '../store'
import { AccessBadge, EmptyState, Panel, PriorityBadge, SourceBadge } from '../ui'

export function TopPriorities() {
  const { ranked } = useResq()
  const top = ranked.slice(0, 5)

  return (
    <Panel
      title="Highest-urgency zones"
      description="Ranked by the illustrative prototype scoring model."
      action={
        <Link href="/priorities" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
          Full board <ArrowRight className="size-3" aria-hidden />
        </Link>
      }
      bodyClassName="p-0 md:p-0"
    >
      {top.length === 0 ? (
        <div className="p-4">
          <EmptyState icon={Siren} title="No zones to rank" description="Records will be ranked here once available." />
        </div>
      ) : (
        <ol className="divide-y">
          {top.map((r, i) => (
            <li key={r.id} className="flex items-center gap-3 px-4 py-3 md:px-5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-xs font-semibold text-foreground">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-medium text-foreground">{r.zoneName}</p>
                  <SourceBadge source={r.source} />
                </div>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{r.mission}</p>
              </div>
              <div className="hidden sm:block">
                <AccessBadge access={r.roadAccess} />
              </div>
              <div className="flex flex-col items-end gap-1">
                <PriorityBadge level={r.level} />
                <span className="font-mono text-xs tabular-nums text-muted-foreground">{r.score.toFixed(1)}</span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  )
}
