'use client'

import { useMemo, useState } from 'react'
import { ChevronDown, Siren } from 'lucide-react'
import { FACTOR_LABELS } from '@/lib/scoring'
import { PRIORITY_COLORS } from '@/lib/format'
import type { PriorityLevel, ScoringWeights } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useResq } from '../store'
import { AccessBadge, DamageBadge, EmptyState, Panel, PriorityBadge, SelectField, SourceBadge } from '../ui'

export function PriorityBoard() {
  const { ranked, missions, weights } = useResq()
  const [level, setLevel] = useState<'all' | PriorityLevel>('all')
  const [mission, setMission] = useState('all')
  const [expanded, setExpanded] = useState<string | null>(null)

  const counts = useMemo(
    () => ({
      Critical: ranked.filter((r) => r.level === 'Critical').length,
      High: ranked.filter((r) => r.level === 'High').length,
      Moderate: ranked.filter((r) => r.level === 'Moderate').length,
    }),
    [ranked],
  )

  const shown = ranked.filter((r) => (level === 'all' || r.level === level) && (mission === 'all' || r.mission === mission))
  const total = Object.values(weights).reduce((a, b) => a + b, 0) || 1

  return (
    <Panel
      title="Emergency priority board"
      description="Ranked highest to lowest urgency. Scores recalculate from displayed records and current weights."
      bodyClassName="p-0 md:p-0"
    >
      <div className="flex flex-wrap items-end gap-3 border-b p-4 md:p-5">
        <div role="group" aria-label="Filter by priority level" className="flex flex-wrap gap-2">
          {(['all', 'Critical', 'High', 'Moderate'] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLevel(l)}
              aria-pressed={level === l}
              className={cn(
                'rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                level === l ? 'border-primary/50 bg-primary/10 text-foreground' : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {l === 'all' ? `All (${ranked.length})` : `${l} (${counts[l]})`}
            </button>
          ))}
        </div>
        <SelectField
          id="p-mission"
          label="Mission"
          className="ml-auto w-full sm:w-64"
          value={mission}
          onChange={setMission}
          options={[{ value: 'all', label: 'All missions' }, ...missions.map((m) => ({ value: m, label: m }))]}
        />
      </div>

      {shown.length === 0 ? (
        <div className="p-4 md:p-5">
          <EmptyState icon={Siren} title="No zones at this level" description="Try a different priority level or mission filter." />
        </div>
      ) : (
        <ol className="divide-y">
          {shown.map((r) => {
            const rank = ranked.indexOf(r) + 1
            const open = expanded === r.id
            return (
              <li key={r.id} className="relative">
                <span
                  className="absolute inset-y-0 left-0 w-1"
                  style={{ background: PRIORITY_COLORS[r.level] }}
                  aria-hidden
                />
                <div className="flex flex-col gap-3 p-4 pl-5 md:p-5 md:pl-6">
                  <div className="flex flex-wrap items-start gap-3">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-sm font-semibold text-foreground">
                      {rank}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-foreground">{r.zoneName}</h3>
                        <SourceBadge source={r.source} />
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">{r.mission}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="font-mono text-lg font-semibold tabular-nums text-foreground">{r.score.toFixed(1)}</p>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">score / 100</p>
                      </div>
                      <PriorityBadge level={r.level} />
                    </div>
                  </div>

                  <dl className="grid gap-3 text-sm md:grid-cols-2 xl:grid-cols-4">
                    <div>
                      <dt className="text-xs font-medium text-muted-foreground">Evidence</dt>
                      <dd className="mt-1 flex flex-col gap-1.5 text-xs leading-relaxed text-foreground">
                        <DamageBadge damage={r.damage} />
                        {r.evidence}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-muted-foreground">Reason</dt>
                      <dd className="mt-1 text-xs leading-relaxed text-foreground">{r.reason}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-muted-foreground">Recommended next action</dt>
                      <dd className="mt-1 text-xs leading-relaxed text-foreground">{r.nextAction}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-medium text-muted-foreground">Accessibility</dt>
                      <dd className="mt-1 flex flex-col gap-1 text-xs text-muted-foreground">
                        <AccessBadge access={r.roadAccess} />
                        <span>{r.roadsDamaged} damaged road segment{r.roadsDamaged === 1 ? '' : 's'}</span>
                      </dd>
                    </div>
                  </dl>

                  <button
                    type="button"
                    onClick={() => setExpanded(open ? null : r.id)}
                    aria-expanded={open}
                    className="inline-flex w-fit items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <ChevronDown className={cn('size-3.5 transition-transform', open && 'rotate-180')} aria-hidden />
                    {open ? 'Hide' : 'Show'} score breakdown
                  </button>
                  {open && (
                    <ul className="grid gap-2 rounded-lg bg-muted/40 p-3 sm:grid-cols-2 lg:grid-cols-5">
                      {(Object.keys(weights) as (keyof ScoringWeights)[]).map((k) => {
                        const contribution = (r.factors[k] * weights[k]) / total
                        return (
                          <li key={k} className="flex flex-col gap-1">
                            <span className="text-[11px] text-muted-foreground">{FACTOR_LABELS[k]}</span>
                            <div className="h-1.5 overflow-hidden rounded-full bg-background">
                              <div className="h-full bg-primary" style={{ width: `${r.factors[k]}%` }} />
                            </div>
                            <span className="font-mono text-[11px] tabular-nums text-foreground">
                              {r.factors[k].toFixed(0)} × {((weights[k] / total) * 100).toFixed(0)}% = {contribution.toFixed(1)}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </Panel>
  )
}
