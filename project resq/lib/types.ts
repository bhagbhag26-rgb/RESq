export type DamageCategory = 'none' | 'minor' | 'major' | 'destroyed'

export type RoadAccess = 'open' | 'restricted' | 'blocked' | 'unknown'

export type RecordSource = 'demo' | 'model'

export type PriorityLevel = 'Critical' | 'High' | 'Moderate'

export interface Coordinates {
  lat: number
  lng: number
}

export interface ZoneRecord {
  id: string
  zoneName: string
  mission: string
  source: RecordSource
  imagery: 'Satellite' | 'UAV'
  damage: DamageCategory
  /** 0–1 classifier confidence. For DEMO records this is an illustrative value. */
  confidence: number
  evidence: string
  timestamp: string
  peopleDetected: number
  buildingsAffected: number
  roadsDamaged: number
  roadAccess: RoadAccess
  /** 1 (low) – 5 (extreme) */
  disasterSeverity: number
  /** Distance to nearest hospital / shelter / utility in km, null when unknown */
  criticalFacilityKm: number | null
  criticalFacility: string | null
  coordinates: Coordinates | null
}

export interface ScoringWeights {
  humanSafety: number
  buildingDamage: number
  disasterSeverity: number
  roadAccessibility: number
  criticalFacility: number
}

export interface FactorScores {
  humanSafety: number
  buildingDamage: number
  disasterSeverity: number
  roadAccessibility: number
  criticalFacility: number
}

export interface ScoredRecord extends ZoneRecord {
  score: number
  factors: FactorScores
  level: PriorityLevel
  reason: string
  nextAction: string
}

export type UploadStatus = 'queued-demo' | 'analyzing' | 'complete' | 'error'

export interface UploadItem {
  id: string
  fileName: string
  fileType: string
  fileSize: number
  mission: string
  analysisType: string
  status: UploadStatus
  message: string
  createdAt: string
  recordsReturned: number
}
