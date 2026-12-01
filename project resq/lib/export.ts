import { DAMAGE_LABELS, ACCESS_LABELS, isValidCoordinates } from './format'
import type { ScoredRecord } from './types'

function csvCell(value: unknown): string {
  const s = value === null || value === undefined ? '' : String(value)
  // Prevent spreadsheet formula injection and escape quotes.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export function recordsToCsv(records: ScoredRecord[]): string {
  const header = [
    'rank',
    'id',
    'data_source',
    'zone',
    'mission',
    'imagery',
    'damage_category',
    'confidence',
    'priority_score',
    'priority_level',
    'people_detected',
    'buildings_affected',
    'roads_damaged',
    'road_access',
    'disaster_severity',
    'critical_facility',
    'critical_facility_km',
    'latitude',
    'longitude',
    'evidence',
    'reason',
    'recommended_next_action',
    'timestamp_utc',
  ]
  const rows = records.map((r, i) => [
    i + 1,
    r.id,
    r.source === 'demo' ? 'DEMO (sample, not model output)' : 'MODEL',
    r.zoneName,
    r.mission,
    r.imagery,
    DAMAGE_LABELS[r.damage],
    r.confidence.toFixed(2),
    r.score.toFixed(1),
    r.level,
    r.peopleDetected,
    r.buildingsAffected,
    r.roadsDamaged,
    ACCESS_LABELS[r.roadAccess],
    r.disasterSeverity,
    r.criticalFacility ?? '',
    r.criticalFacilityKm ?? '',
    isValidCoordinates(r.coordinates) ? r.coordinates.lat : '',
    isValidCoordinates(r.coordinates) ? r.coordinates.lng : '',
    r.evidence,
    r.reason,
    r.nextAction,
    r.timestamp,
  ])
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
}

export function recordsToGeoJson(records: ScoredRecord[]) {
  const features = records
    .filter((r) => isValidCoordinates(r.coordinates))
    .map((r) => ({
      type: 'Feature' as const,
      geometry: {
        type: 'Point' as const,
        coordinates: [r.coordinates!.lng, r.coordinates!.lat],
      },
      properties: {
        id: r.id,
        data_source: r.source === 'demo' ? 'DEMO' : 'MODEL',
        location_note:
          r.source === 'demo'
            ? 'Illustrative demo position. Not an actual incident location.'
            : 'Coordinates as supplied by the inference service.',
        zone: r.zoneName,
        mission: r.mission,
        damage_category: DAMAGE_LABELS[r.damage],
        confidence: r.confidence,
        priority_score: r.score,
        priority_level: r.level,
        people_detected: r.peopleDetected,
        buildings_affected: r.buildingsAffected,
        roads_damaged: r.roadsDamaged,
        road_access: ACCESS_LABELS[r.roadAccess],
        timestamp_utc: r.timestamp,
      },
    }))
  return {
    type: 'FeatureCollection' as const,
    metadata: {
      generator: 'ResQ AI prototype',
      generated_at: new Date().toISOString(),
      disclaimer:
        'Prototype output. Priority scores use an illustrative, configurable model and are not a validated emergency dispatch system.',
    },
    features,
  }
}

export function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
