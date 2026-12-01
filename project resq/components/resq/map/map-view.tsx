'use client'

import dynamic from 'next/dynamic'
import { useMemo, useState } from 'react'
import { Loader2, MapPinOff } from 'lucide-react'
import { isValidCoordinates } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useResq } from '../store'
import { EmptyState, Notice, Panel, PriorityBadge, SourceBadge } from '../ui'
import type { LayerVisibility } from './leaflet-map'

const LeafletMap = dynamic(() => import('./leaflet-map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center gap-2 text-sm text-muted-foreground">
      <Loader2 className="size-4 animate-spin" aria-hidden /> Loading map…
    </div>
  ),
})

const LEGEND: { key: keyof LayerVisibility; label: string; swatch: React.ReactNode }[] = [
  { key: 'people', label: 'People detections', swatch: <span className="size-3.5 rounded-full bg-[#22d3ee]" /> },
  { key: 'buildings', label: 'Affected buildings', swatch: <span className="size-3.5 rounded-[3px] bg-[#fb923c]" /> },
  { key: 'roads', label: 'Road access issue', swatch: <span className="size-3 rotate-45 rounded-[2px] bg-[#f87171]" /> },
  { key: 'zones', label: 'Priority zones', swatch: <span className="size-3.5 rounded-full border-2 border-dashed border-[#f87171] bg-[#f87171]/20" /> },
]

export function MapView() {
  const { ranked } = useResq()
  const [layers, setLayers] = useState<LayerVisibility>({ zones: true, people: true, buildings: true, roads: true })
  const [focusId, setFocusId] = useState<string | null>(null)

  const located = useMemo(() => ranked.filter((r) => isValidCoordinates(r.coordinates)), [ranked])
  const missing = ranked.length - located.length
  const demoCount = located.filter((r) => r.source === 'demo').length

  return (
    <div className="flex flex-col gap-6">
      {demoCount > 0 && (
        <Notice tone="demo" title={`${demoCount} DEMO marker${demoCount === 1 ? '' : 's'} — illustrative positions only`}>
          Demo markers are drawn with dashed outlines. They are placeholder positions for this prototype and are not
          actual incident locations. Only coordinates supplied by a connected inference service are shown as MODEL.
        </Notice>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="overflow-hidden rounded-xl border bg-card" aria-label="Map">
          <div className="h-[420px] md:h-[560px]">
            {located.length === 0 ? (
              <div className="flex h-full items-center justify-center p-6">
                <EmptyState
                  icon={MapPinOff}
                  title="No verified coordinates"
                  description="None of the displayed records include valid coordinates, so nothing is plotted. Locations are never guessed."
                />
              </div>
            ) : (
              <LeafletMap records={located} layers={layers} focusId={focusId} />
            )}
          </div>
        </section>

        <div className="flex flex-col gap-6">
          <Panel title="Legend & layers">
            <ul className="flex flex-col gap-2">
              {LEGEND.map((l) => (
                <li key={l.key}>
                  <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
                    <input
                      type="checkbox"
                      checked={layers[l.key]}
                      onChange={(e) => setLayers({ ...layers, [l.key]: e.target.checked })}
                      className="size-4 accent-[var(--primary)]"
                    />
                    <span className="flex w-4 justify-center" aria-hidden>{l.swatch}</span>
                    {l.label}
                  </label>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2 border-t pt-3">
              <PriorityBadge level="Critical" />
              <PriorityBadge level="High" />
              <PriorityBadge level="Moderate" />
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Zone circle colour shows priority level; size scales with score. Dashed outline = DEMO.
            </p>
          </Panel>

          <Panel
            title="Plotted zones"
            description={`${located.length} with coordinates${missing > 0 ? ` · ${missing} without (not plotted)` : ''}`}
            bodyClassName="p-0 md:p-0"
          >
            <ul className="max-h-80 divide-y overflow-y-auto">
              {located.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => setFocusId(r.id)}
                    className={cn(
                      'flex w-full flex-col gap-1 px-4 py-2.5 text-left hover:bg-muted/40',
                      focusId === r.id && 'bg-muted/60',
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <SourceBadge source={r.source} />
                      <span className="truncate text-sm text-foreground">{r.zoneName}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <PriorityBadge level={r.level} />
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {r.coordinates!.lat.toFixed(3)}, {r.coordinates!.lng.toFixed(3)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
              {located.length === 0 && <li className="px-4 py-6 text-center text-sm text-muted-foreground">Nothing plotted.</li>}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  )
}
