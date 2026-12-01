import type {
  DamageCategory,
  FactorScores,
  PriorityLevel,
  RoadAccess,
  ScoredRecord,
  ScoringWeights,
  ZoneRecord,
} from './types'

export const DEFAULT_WEIGHTS: ScoringWeights = {
  humanSafety: 30,
  buildingDamage: 25,
  disasterSeverity: 20,
  roadAccessibility: 15,
  criticalFacility: 10,
}

export const FACTOR_LABELS: Record<keyof ScoringWeights, string> = {
  humanSafety: 'Human safety indicators',
  buildingDamage: 'Building damage',
  disasterSeverity: 'Disaster severity',
  roadAccessibility: 'Road accessibility',
  criticalFacility: 'Critical-facility proximity',
}

export const PRIORITY_THRESHOLDS = { critical: 65, high: 45 }

const DAMAGE_SCORE: Record<DamageCategory, number> = {
  none: 0,
  minor: 33,
  major: 67,
  destroyed: 100,
}

const ACCESS_SCORE: Record<RoadAccess, number> = {
  open: 0,
  restricted: 50,
  blocked: 100,
  unknown: 50,
}

const clamp = (n: number, min = 0, max = 100) => Math.min(max, Math.max(min, n))

export function computeFactors(r: ZoneRecord): FactorScores {
  return {
    humanSafety: clamp((r.peopleDetected / 25) * 100),
    buildingDamage: clamp(DAMAGE_SCORE[r.damage] * 0.7 + clamp((r.buildingsAffected / 40) * 100) * 0.3),
    disasterSeverity: clamp(((r.disasterSeverity - 1) / 4) * 100),
    roadAccessibility: clamp(ACCESS_SCORE[r.roadAccess] * 0.7 + clamp((r.roadsDamaged / 5) * 100) * 0.3),
    criticalFacility:
      r.criticalFacilityKm === null ? 0 : clamp((1 - r.criticalFacilityKm / 5) * 100),
  }
}

export function scoreFromFactors(f: FactorScores, w: ScoringWeights): number {
  const total = Object.values(w).reduce((a, b) => a + b, 0)
  if (total <= 0) return 0
  const sum = (Object.keys(w) as (keyof ScoringWeights)[]).reduce((acc, k) => acc + f[k] * w[k], 0)
  return Math.round((sum / total) * 10) / 10
}

export function levelFor(score: number): PriorityLevel {
  if (score >= PRIORITY_THRESHOLDS.critical) return 'Critical'
  if (score >= PRIORITY_THRESHOLDS.high) return 'High'
  return 'Moderate'
}

function buildReason(r: ZoneRecord, f: FactorScores, w: ScoringWeights): string {
  const contributions = (Object.keys(w) as (keyof ScoringWeights)[])
    .map((k) => ({ k, v: f[k] * w[k] }))
    .filter((c) => c.v > 0)
    .sort((a, b) => b.v - a.v)
    .slice(0, 2)

  if (contributions.length === 0) return 'No significant risk indicators in the supplied record.'

  const parts = contributions.map(({ k }) => {
    switch (k) {
      case 'humanSafety':
        return `${r.peopleDetected} person detection${r.peopleDetected === 1 ? '' : 's'} flagged`
      case 'buildingDamage':
        return `${r.buildingsAffected} building${r.buildingsAffected === 1 ? '' : 's'} affected (${r.damage === 'none' ? 'no visible damage' : r.damage})`
      case 'disasterSeverity':
        return `disaster severity ${r.disasterSeverity}/5`
      case 'roadAccessibility':
        return `access ${r.roadAccess}, ${r.roadsDamaged} damaged road segment${r.roadsDamaged === 1 ? '' : 's'}`
      case 'criticalFacility':
        return `${r.criticalFacility ?? 'critical facility'} within ${r.criticalFacilityKm} km`
    }
  })
  const text = parts.join('; ')
  return text.charAt(0).toUpperCase() + text.slice(1) + '.'
}

function buildNextAction(r: ZoneRecord, level: PriorityLevel): string {
  const actions: string[] = []
  if (r.peopleDetected > 0) actions.push('verify person detections with a ground team or follow-up UAV pass')
  if (r.roadAccess === 'blocked') actions.push('identify an alternate access route before deployment')
  else if (r.roadAccess === 'restricted') actions.push('confirm vehicle clearance on restricted roads')
  if (r.damage === 'destroyed' || r.damage === 'major') actions.push('request structural assessment of affected buildings')
  if (r.criticalFacilityKm !== null && r.criticalFacilityKm <= 1.5)
    actions.push(`check operational status of ${r.criticalFacility ?? 'nearby facility'}`)
  if (actions.length === 0)
    actions.push(level === 'Moderate' ? 'continue monitoring on next imagery pass' : 'schedule follow-up imagery review')
  const text = actions.slice(0, 2).join('; ')
  return text.charAt(0).toUpperCase() + text.slice(1) + '.'
}

export function rankRecords(records: ZoneRecord[], weights: ScoringWeights): ScoredRecord[] {
  return records
    .map((r) => {
      const factors = computeFactors(r)
      const score = scoreFromFactors(factors, weights)
      const level = levelFor(score)
      return {
        ...r,
        factors,
        score,
        level,
        reason: buildReason(r, factors, weights),
        nextAction: buildNextAction(r, level),
      }
    })
    .sort((a, b) => b.score - a.score)
}
