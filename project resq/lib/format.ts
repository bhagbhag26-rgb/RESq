import type { Coordinates, DamageCategory, PriorityLevel, RoadAccess } from './types'

export const DAMAGE_LABELS: Record<DamageCategory, string> = {
  none: 'No visible damage',
  minor: 'Minor',
  major: 'Major',
  destroyed: 'Destroyed',
}

export const DAMAGE_ORDER: DamageCategory[] = ['none', 'minor', 'major', 'destroyed']

export const DAMAGE_COLORS: Record<DamageCategory, string> = {
  none: '#34d399',
  minor: '#facc15',
  major: '#fb923c',
  destroyed: '#f87171',
}

export const PRIORITY_COLORS: Record<PriorityLevel, string> = {
  Critical: '#f87171',
  High: '#fb923c',
  Moderate: '#38bdf8',
}

export const ACCESS_LABELS: Record<RoadAccess, string> = {
  open: 'Accessible',
  restricted: 'Restricted',
  blocked: 'Blocked',
  unknown: 'Unknown',
}

export function formatTimestamp(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return 'Invalid date'
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  }) + ' UTC'
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function isValidCoordinates(c: Coordinates | null | undefined): c is Coordinates {
  return (
    !!c &&
    typeof c.lat === 'number' &&
    typeof c.lng === 'number' &&
    Number.isFinite(c.lat) &&
    Number.isFinite(c.lng) &&
    c.lat >= -90 &&
    c.lat <= 90 &&
    c.lng >= -180 &&
    c.lng <= 180
  )
}
