'use client'

import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DEFAULT_WEIGHTS, FACTOR_LABELS, PRIORITY_THRESHOLDS } from '@/lib/scoring'
import type { ScoringWeights } from '@/lib/types'
import { useResq } from '../store'
import { Notice, Panel } from '../ui'

const FACTOR_HELP: Record<keyof ScoringWeights, string> = {
  humanSafety: 'Person detections, saturating at 25',
  buildingDamage: 'Damage category (70%) + building count (30%)',
  disasterSeverity: 'Hazard severity on a 1–5 scale',
  roadAccessibility: 'Access status (70%) + damaged segments (30%)',
  criticalFacility: 'Distance to hospital/shelter/utility, within 5 km',
}

export function ScoringPanel() {
  const { weights, setWeights, resetWeights } = useResq()
  const total = Object.values(weights).reduce((a, b) => a + b, 0)
  const isDefault = (Object.keys(DEFAULT_WEIGHTS) as (keyof ScoringWeights)[]).every((k) => weights[k] === DEFAULT_WEIGHTS[k])

  return (
    <Panel
      title="Scoring model"
      description="Transparent, illustrative weighting. Adjust to explore sensitivity."
      action={
        <Button variant="ghost" size="sm" onClick={resetWeights} disabled={isDefault}>
          <RotateCcw aria-hidden /> Reset
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        {(Object.keys(weights) as (keyof ScoringWeights)[]).map((k) => {
          const pct = total > 0 ? (weights[k] / total) * 100 : 0
          return (
            <div key={k} className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`w-${k}`} className="text-xs font-medium text-foreground">
                  {FACTOR_LABELS[k]}
                </label>
                <span className="font-mono text-xs tabular-nums text-primary">{pct.toFixed(0)}%</span>
              </div>
              <input
                id={`w-${k}`}
                type="range"
                min={0}
                max={50}
                step={1}
                value={weights[k]}
                onChange={(e) => setWeights({ ...weights, [k]: Number(e.target.value) })}
                className="w-full accent-[var(--primary)]"
                aria-describedby={`w-${k}-help`}
              />
              <p id={`w-${k}-help`} className="text-[11px] text-muted-foreground">
                {FACTOR_HELP[k]}
              </p>
            </div>
          )
        })}

        {total === 0 && (
          <p role="alert" className="text-xs text-destructive">
            All weights are zero — every zone scores 0. Increase at least one weight.
          </p>
        )}

        <div className="rounded-lg bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground">
          <p className="font-mono text-foreground">score = Σ (factor × weight) ÷ Σ weight</p>
          <p className="mt-2">
            Each factor is normalised to 0–100. Weights are normalised so they always sum to 100%.
          </p>
          <ul className="mt-2 flex flex-col gap-0.5">
            <li><span className="font-medium text-red-300">Critical</span> ≥ {PRIORITY_THRESHOLDS.critical}</li>
            <li><span className="font-medium text-orange-300">High</span> ≥ {PRIORITY_THRESHOLDS.high}</li>
            <li><span className="font-medium text-sky-300">Moderate</span> {'<'} {PRIORITY_THRESHOLDS.high}</li>
          </ul>
        </div>

        <Notice tone="warning" title="Not a validated dispatch system">
          This is a configurable prototype scoring model for demonstration. It has not been validated against real
          incidents and must not be used to dispatch or withhold emergency resources.
        </Notice>
      </div>
    </Panel>
  )
}
