'use client'

import { Building2, Construction, Crosshair, Siren, Users } from 'lucide-react'
import { useResq } from '../store'

export function StatCards() {
  const { records, ranked, missions } = useResq()
  const stats = [
    { label: 'Missions', value: missions.length, icon: Crosshair, hint: 'Loaded in this session' },
    {
      label: 'Detected people',
      value: records.reduce((a, r) => a + r.peopleDetected, 0),
      icon: Users,
      hint: 'Detections, unverified',
    },
    {
      label: 'Affected buildings',
      value: records.reduce((a, r) => a + r.buildingsAffected, 0),
      icon: Building2,
      hint: 'Across all zones',
    },
    {
      label: 'Damaged road segments',
      value: records.reduce((a, r) => a + r.roadsDamaged, 0),
      icon: Construction,
      hint: `${records.filter((r) => r.roadAccess === 'blocked').length} zones blocked`,
    },
    {
      label: 'Critical priority zones',
      value: ranked.filter((r) => r.level === 'Critical').length,
      icon: Siren,
      hint: 'From prototype scoring model',
      accent: true,
    },
  ]

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {stats.map(({ label, value, icon: Icon, hint, accent }) => (
        <li
          key={label}
          className={
            'rounded-xl border bg-card p-4 last:col-span-2 md:last:col-span-1 ' +
            (accent ? 'border-red-400/30' : '')
          }
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <Icon className={'size-4 ' + (accent ? 'text-red-300' : 'text-primary')} aria-hidden />
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-foreground md:text-3xl">{value}</p>
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        </li>
      ))}
    </ul>
  )
}
