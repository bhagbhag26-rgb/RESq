'use client'

import { useMemo, useState } from 'react'
import { ArrowDownUp, Search, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DAMAGE_LABELS, DAMAGE_ORDER, formatTimestamp } from '@/lib/format'
import type { DamageCategory, RecordSource, ZoneRecord } from '@/lib/types'
import { useResq } from '../store'
import { ConfidenceBar, DamageBadge, EmptyState, Panel, SelectField, SourceBadge } from '../ui'

type SortKey = 'timestamp' | 'confidence' | 'damage' | 'zone'

const SORTERS: Record<SortKey, (a: ZoneRecord, b: ZoneRecord) => number> = {
  timestamp: (a, b) => a.timestamp.localeCompare(b.timestamp),
  confidence: (a, b) => a.confidence - b.confidence,
  damage: (a, b) => DAMAGE_ORDER.indexOf(a.damage) - DAMAGE_ORDER.indexOf(b.damage),
  zone: (a, b) => a.zoneName.localeCompare(b.zoneName),
}

export function DamageRecords() {
  const { records, missions } = useResq()
  const [query, setQuery] = useState('')
  const [mission, setMission] = useState('all')
  const [damage, setDamage] = useState<'all' | DamageCategory>('all')
  const [source, setSource] = useState<'all' | RecordSource>('all')
  const [minConfidence, setMinConfidence] = useState('0')
  const [sortKey, setSortKey] = useState<SortKey>('timestamp')
  const [desc, setDesc] = useState(true)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const min = Number(minConfidence)
    const out = records.filter(
      (r) =>
        (mission === 'all' || r.mission === mission) &&
        (damage === 'all' || r.damage === damage) &&
        (source === 'all' || r.source === source) &&
        r.confidence >= min &&
        (!q || `${r.zoneName} ${r.evidence} ${r.id}`.toLowerCase().includes(q)),
    )
    out.sort(SORTERS[sortKey])
    if (desc) out.reverse()
    return out
  }, [records, query, mission, damage, source, minConfidence, sortKey, desc])

  const reset = () => {
    setQuery('')
    setMission('all')
    setDamage('all')
    setSource('all')
    setMinConfidence('0')
  }

  return (
    <Panel
      title="Affected-area records"
      description={`${filtered.length} of ${records.length} records shown`}
      bodyClassName="p-0 md:p-0"
    >
      <div className="grid gap-3 border-b p-4 sm:grid-cols-2 md:p-5 lg:grid-cols-6">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="damage-search" className="text-xs font-medium text-muted-foreground">
            Search
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              id="damage-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Zone, evidence or ID"
              className="h-9 w-full rounded-lg border border-input bg-secondary pl-8 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>
        </div>
        <SelectField
          id="f-mission"
          label="Mission"
          value={mission}
          onChange={setMission}
          options={[{ value: 'all', label: 'All missions' }, ...missions.map((m) => ({ value: m, label: m }))]}
        />
        <SelectField
          id="f-damage"
          label="Damage category"
          value={damage}
          onChange={(v) => setDamage(v as typeof damage)}
          options={[{ value: 'all', label: 'All categories' }, ...DAMAGE_ORDER.map((d) => ({ value: d, label: DAMAGE_LABELS[d] }))]}
        />
        <SelectField
          id="f-source"
          label="Data source"
          value={source}
          onChange={(v) => setSource(v as typeof source)}
          options={[
            { value: 'all', label: 'DEMO + MODEL' },
            { value: 'demo', label: 'DEMO only' },
            { value: 'model', label: 'MODEL only' },
          ]}
        />
        <SelectField
          id="f-conf"
          label="Min. confidence"
          value={minConfidence}
          onChange={setMinConfidence}
          options={[
            { value: '0', label: 'Any' },
            { value: '0.5', label: '≥ 50%' },
            { value: '0.7', label: '≥ 70%' },
            { value: '0.85', label: '≥ 85%' },
          ]}
        />
        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-6">
          <SelectField
            id="f-sort"
            label="Sort by"
            className="w-48"
            value={sortKey}
            onChange={(v) => setSortKey(v as SortKey)}
            options={[
              { value: 'timestamp', label: 'Timestamp' },
              { value: 'confidence', label: 'Confidence' },
              { value: 'damage', label: 'Damage severity' },
              { value: 'zone', label: 'Zone name' },
            ]}
          />
          <Button variant="outline" size="lg" onClick={() => setDesc((d) => !d)} aria-label={`Sort ${desc ? 'ascending' : 'descending'}`}>
            <ArrowDownUp aria-hidden />
            {desc ? 'Desc' : 'Asc'}
          </Button>
          <Button variant="ghost" size="lg" onClick={reset} className="ml-auto">
            Reset filters
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-4 md:p-5">
          <EmptyState
            icon={SearchX}
            title="No records match"
            description={records.length === 0 ? 'No records are loaded. Enable DEMO records or run an analysis.' : 'Adjust or reset the filters.'}
            action={records.length > 0 ? <Button variant="outline" onClick={reset}>Reset filters</Button> : undefined}
          />
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto lg:block">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">Affected-area damage records</caption>
              <thead className="border-b text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-2.5 font-medium">Zone</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Damage</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Confidence</th>
                  <th scope="col" className="px-3 py-2.5 font-medium">Evidence</th>
                  <th scope="col" className="px-5 py-2.5 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((r) => (
                  <tr key={r.id} className="align-top hover:bg-muted/30">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <SourceBadge source={r.source} />
                        <span className="font-medium text-foreground">{r.zoneName}</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {r.mission} · {r.imagery}
                      </p>
                    </td>
                    <td className="px-3 py-3"><DamageBadge damage={r.damage} /></td>
                    <td className="px-3 py-3"><ConfidenceBar value={r.confidence} /></td>
                    <td className="max-w-sm px-3 py-3 text-xs leading-relaxed text-muted-foreground">{r.evidence}</td>
                    <td className="whitespace-nowrap px-5 py-3 font-mono text-xs text-muted-foreground">{formatTimestamp(r.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="divide-y lg:hidden">
            {filtered.map((r) => (
              <li key={r.id} className="flex flex-col gap-2 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <SourceBadge source={r.source} />
                  <span className="text-sm font-medium text-foreground">{r.zoneName}</span>
                </div>
                <p className="text-xs text-muted-foreground">{r.mission} · {r.imagery}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <DamageBadge damage={r.damage} />
                  <ConfidenceBar value={r.confidence} />
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">{r.evidence}</p>
                <p className="font-mono text-[11px] text-muted-foreground">{formatTimestamp(r.timestamp)}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  )
}
