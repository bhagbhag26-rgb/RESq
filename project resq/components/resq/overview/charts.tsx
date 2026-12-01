'use client'

import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BarChart3 } from 'lucide-react'
import { DAMAGE_COLORS, DAMAGE_LABELS, DAMAGE_ORDER } from '@/lib/format'
import { useResq } from '../store'
import { EmptyState, Panel } from '../ui'

const tooltipStyle = {
  contentStyle: {
    background: '#0f1a30',
    border: '1px solid #22304d',
    borderRadius: 8,
    fontSize: 12,
    color: '#e6edf7',
  },
  labelStyle: { color: '#e6edf7' },
  itemStyle: { color: '#e6edf7' },
  cursor: { fill: 'rgba(34, 211, 238, 0.06)' },
}

const axisProps = {
  stroke: '#94a3bd',
  fontSize: 11,
  tickLine: false,
  axisLine: false,
}

export function DamageDistributionChart() {
  const { records } = useResq()
  const data = useMemo(
    () =>
      DAMAGE_ORDER.map((d) => ({
        key: d,
        name: DAMAGE_LABELS[d],
        zones: records.filter((r) => r.damage === d).length,
        buildings: records.filter((r) => r.damage === d).reduce((a, r) => a + r.buildingsAffected, 0),
      })),
    [records],
  )

  return (
    <Panel title="Damage distribution" description="Zones per damage category, with affected building totals.">
      {records.length === 0 ? (
        <EmptyState icon={BarChart3} title="No records" description="Enable DEMO records or analyse imagery to populate this chart." />
      ) : (
        <>
          <div className="h-64" role="img" aria-label="Bar chart of zones per damage category">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="#1e2b46" vertical={false} />
                <XAxis dataKey="name" {...axisProps} interval={0} tick={{ fontSize: 11 }} />
                <YAxis {...axisProps} allowDecimals={false} />
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="zones" name="Zones" radius={[4, 4, 0, 0]}>
                  {data.map((d) => (
                    <Cell key={d.key} fill={DAMAGE_COLORS[d.key]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {data.map((d) => (
              <div key={d.key} className="rounded-lg bg-muted/60 px-3 py-2">
                <dt className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className="size-2 rounded-sm" style={{ background: DAMAGE_COLORS[d.key] }} aria-hidden />
                  {d.name}
                </dt>
                <dd className="font-mono text-sm tabular-nums text-foreground">{d.buildings} bldgs</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Panel>
  )
}

const MISSION_COLORS = ['#22d3ee', '#3b82f6', '#818cf8', '#a78bfa', '#2dd4bf']

export function MissionActivityChart() {
  const { records } = useResq()
  const { data, missions } = useMemo(() => {
    const missions = [...new Set(records.map((r) => r.mission))]
    const byDay = new Map<string, Record<string, number | string>>()
    records.forEach((r) => {
      const day = r.timestamp.slice(0, 10)
      const row = byDay.get(day) ?? { day }
      row[r.mission] = ((row[r.mission] as number) ?? 0) + 1
      byDay.set(day, row)
    })
    const data = [...byDay.values()]
      .sort((a, b) => String(a.day).localeCompare(String(b.day)))
      .map((row) => ({
        ...row,
        label: new Date(`${row.day}T00:00:00Z`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'UTC' }),
      }))
    return { data, missions }
  }, [records])

  return (
    <Panel title="Mission activity" description="Assessed zones per day (UTC), stacked by mission.">
      {records.length === 0 ? (
        <EmptyState icon={BarChart3} title="No activity" description="Mission activity appears once records are available." />
      ) : (
        <div className="h-[19rem]" role="img" aria-label="Stacked bar chart of assessed zones per day by mission">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="#1e2b46" vertical={false} />
              <XAxis dataKey="label" {...axisProps} />
              <YAxis {...axisProps} allowDecimals={false} />
              <Tooltip {...tooltipStyle} />
              <Legend
                wrapperStyle={{ fontSize: 11, color: '#94a3bd', paddingTop: 8 }}
                formatter={(v: string) => <span style={{ color: '#c9d4e6' }}>{v.length > 28 ? v.slice(0, 28) + '…' : v}</span>}
              />
              {missions.map((m, i) => (
                <Bar
                  key={m}
                  dataKey={m}
                  stackId="a"
                  fill={MISSION_COLORS[i % MISSION_COLORS.length]}
                  radius={i === missions.length - 1 ? [4, 4, 0, 0] : 0}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
  )
}
