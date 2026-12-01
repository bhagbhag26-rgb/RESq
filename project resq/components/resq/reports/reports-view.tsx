'use client'

import { useMemo, useState } from 'react'
import { Download, FileSpreadsheet, FileText, Globe2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { downloadFile, recordsToCsv, recordsToGeoJson } from '@/lib/export'
import { DAMAGE_LABELS, DAMAGE_ORDER, isValidCoordinates } from '@/lib/format'
import type { RecordSource } from '@/lib/types'
import { useResq } from '../store'
import { DamageBadge, EmptyState, Notice, Panel, PriorityBadge, SelectField, SourceBadge } from '../ui'

export function ReportsView() {
  const { ranked, missions, weights } = useResq()
  const [mission, setMission] = useState('all')
  const [source, setSource] = useState<'all' | RecordSource>('all')
  const [status, setStatus] = useState<string | null>(null)

  const rows = useMemo(
    () => ranked.filter((r) => (mission === 'all' || r.mission === mission) && (source === 'all' || r.source === source)),
    [ranked, mission, source],
  )
  const geoCount = rows.filter((r) => isValidCoordinates(r.coordinates)).length
  const stamp = new Date().toISOString().slice(0, 10)
  const slug = mission === 'all' ? 'all-missions' : mission.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

  const summary = useMemo(() => {
    const avgConf = rows.length ? rows.reduce((a, r) => a + r.confidence, 0) / rows.length : 0
    return {
      zones: rows.length,
      demo: rows.filter((r) => r.source === 'demo').length,
      model: rows.filter((r) => r.source === 'model').length,
      people: rows.reduce((a, r) => a + r.peopleDetected, 0),
      buildings: rows.reduce((a, r) => a + r.buildingsAffected, 0),
      roads: rows.reduce((a, r) => a + r.roadsDamaged, 0),
      blocked: rows.filter((r) => r.roadAccess === 'blocked').length,
      critical: rows.filter((r) => r.level === 'Critical').length,
      high: rows.filter((r) => r.level === 'High').length,
      moderate: rows.filter((r) => r.level === 'Moderate').length,
      avgConf,
      damage: DAMAGE_ORDER.map((d) => ({ d, n: rows.filter((r) => r.damage === d).length })),
    }
  }, [rows])

  const exportCsv = () => {
    downloadFile('\uFEFF' + recordsToCsv(rows), `resq-${slug}-${stamp}.csv`, 'text/csv;charset=utf-8')
    setStatus(`CSV exported with ${rows.length} record${rows.length === 1 ? '' : 's'}.`)
  }
  const exportGeo = () => {
    const geo = recordsToGeoJson(rows)
    downloadFile(JSON.stringify(geo, null, 2), `resq-${slug}-${stamp}.geojson`, 'application/geo+json')
    setStatus(`GeoJSON exported with ${geo.features.length} feature${geo.features.length === 1 ? '' : 's'} (${rows.length - geo.features.length} without coordinates excluded).`)
  }

  const total = Object.values(weights).reduce((a, b) => a + b, 0) || 1

  return (
    <div className="flex flex-col gap-6">
      <Panel title="Report scope" description="Exports include exactly the records shown below, in priority order.">
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <SelectField
            id="r-mission"
            label="Mission"
            className="md:w-72"
            value={mission}
            onChange={setMission}
            options={[{ value: 'all', label: 'All missions' }, ...missions.map((m) => ({ value: m, label: m }))]}
          />
          <SelectField
            id="r-source"
            label="Data source"
            className="md:w-48"
            value={source}
            onChange={(v) => setSource(v as typeof source)}
            options={[
              { value: 'all', label: 'DEMO + MODEL' },
              { value: 'demo', label: 'DEMO only' },
              { value: 'model', label: 'MODEL only' },
            ]}
          />
          <div className="flex flex-wrap gap-2 md:ml-auto">
            <Button size="lg" onClick={exportCsv} disabled={rows.length === 0}>
              <FileSpreadsheet aria-hidden /> Export CSV
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={exportGeo}
              disabled={geoCount === 0}
              title={geoCount === 0 ? 'No records with valid coordinates' : undefined}
            >
              <Globe2 aria-hidden /> Export GeoJSON ({geoCount})
            </Button>
          </div>
        </div>
        <p aria-live="polite" className="mt-3 min-h-5 text-xs text-success">
          {status && (
            <span className="inline-flex items-center gap-1.5">
              <Download className="size-3.5" aria-hidden /> {status}
            </span>
          )}
        </p>
        {geoCount === 0 && rows.length > 0 && (
          <p className="text-xs text-muted-foreground">GeoJSON is unavailable because no records in scope have valid coordinates.</p>
        )}
      </Panel>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel title="Records in report" description={`${rows.length} records`} bodyClassName="p-0 md:p-0">
          {rows.length === 0 ? (
            <div className="p-4 md:p-5">
              <EmptyState icon={FileText} title="Nothing to report" description="No records match this scope." />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <caption className="sr-only">Records included in the report</caption>
                <thead className="border-b text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-medium">#</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Zone</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Damage</th>
                    <th scope="col" className="px-3 py-2.5 font-medium">Priority</th>
                    <th scope="col" className="px-3 py-2.5 font-medium text-right">People</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">Coords</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {rows.map((r, i) => (
                    <tr key={r.id} className="hover:bg-muted/30">
                      <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{i + 1}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <SourceBadge source={r.source} />
                          <span className="text-foreground">{r.zoneName}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5"><DamageBadge damage={r.damage} /></td>
                      <td className="px-3 py-2.5">
                        <span className="flex items-center gap-2">
                          <PriorityBadge level={r.level} />
                          <span className="font-mono text-xs text-muted-foreground">{r.score.toFixed(1)}</span>
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{r.peopleDetected}</td>
                      <td className="px-4 py-2.5 text-xs">
                        {isValidCoordinates(r.coordinates) ? (
                          <span className="text-success">Yes</span>
                        ) : (
                          <span className="text-muted-foreground">None</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel title="Mission summary" description={mission === 'all' ? 'All missions' : mission}>
          <dl className="grid grid-cols-2 gap-3">
            {[
              ['Zones assessed', summary.zones],
              ['People detected', summary.people],
              ['Buildings affected', summary.buildings],
              ['Damaged road segs', summary.roads],
              ['Zones blocked', summary.blocked],
              ['Avg. confidence', `${Math.round(summary.avgConf * 100)}%`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-muted/50 px-3 py-2">
                <dt className="text-[11px] text-muted-foreground">{k}</dt>
                <dd className="font-mono text-lg font-semibold tabular-nums text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-4 flex flex-col gap-2 border-t pt-4">
            <p className="text-xs font-medium text-muted-foreground">Priority breakdown</p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="flex items-center gap-1.5"><PriorityBadge level="Critical" /> {summary.critical}</span>
              <span className="flex items-center gap-1.5"><PriorityBadge level="High" /> {summary.high}</span>
              <span className="flex items-center gap-1.5"><PriorityBadge level="Moderate" /> {summary.moderate}</span>
            </div>
          </div>
          <div className="mt-4 flex flex-col gap-1.5 border-t pt-4">
            <p className="text-xs font-medium text-muted-foreground">Damage categories</p>
            {summary.damage.map(({ d, n }) => (
              <div key={d} className="flex items-center justify-between text-xs">
                <span className="text-foreground">{DAMAGE_LABELS[d]}</span>
                <span className="font-mono tabular-nums text-muted-foreground">{n}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 border-t pt-4 text-xs leading-relaxed text-muted-foreground">
            <p>
              Data provenance: <span className="text-warning">{summary.demo} DEMO</span> ·{' '}
              <span className="text-primary">{summary.model} MODEL</span>
            </p>
            <p className="mt-1">
              Weights: safety {Math.round((weights.humanSafety / total) * 100)}%, buildings{' '}
              {Math.round((weights.buildingDamage / total) * 100)}%, severity {Math.round((weights.disasterSeverity / total) * 100)}%, roads{' '}
              {Math.round((weights.roadAccessibility / total) * 100)}%, facilities {Math.round((weights.criticalFacility / total) * 100)}%.
            </p>
          </div>
          {summary.demo > 0 && (
            <Notice tone="demo" title="Contains DEMO records" className="mt-4">
              Exports label each row&apos;s data source. DEMO rows are samples, not model output.
            </Notice>
          )}
        </Panel>
      </div>
    </div>
  )
}
