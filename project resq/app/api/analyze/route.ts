import { NextResponse } from 'next/server'
import type { DamageCategory, RoadAccess, ZoneRecord } from '@/lib/types'

const MAX_BYTES = 4 * 1024 * 1024
const ALLOWED_TYPES = /^(image\/(png|jpeg|webp|tiff)|video\/(mp4|webm|quicktime))$/
const DAMAGE: DamageCategory[] = ['none', 'minor', 'major', 'destroyed']
const ACCESS: RoadAccess[] = ['open', 'restricted', 'blocked', 'unknown']

function num(v: unknown, fallback = 0) {
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isFinite(n) ? n : fallback
}

function str(v: unknown, fallback = '', max = 300) {
  return typeof v === 'string' ? v.slice(0, max) : fallback
}

function normalize(raw: Record<string, unknown>, i: number, mission: string): ZoneRecord | null {
  const damage = DAMAGE.includes(raw.damage as DamageCategory) ? (raw.damage as DamageCategory) : null
  if (!damage) return null
  const coords = raw.coordinates as { lat?: unknown; lng?: unknown } | null | undefined
  const lat = coords ? Number(coords.lat) : NaN
  const lng = coords ? Number(coords.lng) : NaN
  const validCoords =
    Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
  const facilityKm = raw.criticalFacilityKm === null || raw.criticalFacilityKm === undefined ? null : num(raw.criticalFacilityKm, NaN)
  return {
    id: str(raw.id, `MODEL-${Date.now()}-${i}`, 64),
    zoneName: str(raw.zoneName, `Model zone ${i + 1}`, 120),
    mission,
    source: 'model',
    imagery: raw.imagery === 'Satellite' ? 'Satellite' : 'UAV',
    damage,
    confidence: Math.min(1, Math.max(0, num(raw.confidence))),
    evidence: str(raw.evidence, 'Evidence not supplied by inference service.'),
    timestamp: str(raw.timestamp, new Date().toISOString(), 40),
    peopleDetected: Math.max(0, Math.round(num(raw.peopleDetected))),
    buildingsAffected: Math.max(0, Math.round(num(raw.buildingsAffected))),
    roadsDamaged: Math.max(0, Math.round(num(raw.roadsDamaged))),
    roadAccess: ACCESS.includes(raw.roadAccess as RoadAccess) ? (raw.roadAccess as RoadAccess) : 'unknown',
    disasterSeverity: Math.min(5, Math.max(1, Math.round(num(raw.disasterSeverity, 3)))),
    criticalFacilityKm: facilityKm !== null && Number.isFinite(facilityKm) ? facilityKm : null,
    criticalFacility: str(raw.criticalFacility, '', 80) || null,
    coordinates: validCoords ? { lat, lng } : null,
  }
}

export async function POST(req: Request) {
  const endpoint = process.env.RESQ_INFERENCE_URL
  if (!endpoint) {
    return NextResponse.json(
      {
        mode: 'demo',
        error:
          'No inference service is connected. Set RESQ_INFERENCE_URL to enable real analysis. No predictions were generated.',
      },
      { status: 503 },
    )
  }

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return NextResponse.json({ error: 'Request must be multipart form data.' }, { status: 400 })
  }

  const file = form.get('file')
  const mission = str(form.get('mission'), '', 120).trim()
  const analysisType = str(form.get('analysisType'), '', 120)

  if (!(file instanceof File)) return NextResponse.json({ error: 'No file was provided.' }, { status: 400 })
  if (!mission) return NextResponse.json({ error: 'Mission name is required.' }, { status: 400 })
  if (!ALLOWED_TYPES.test(file.type))
    return NextResponse.json({ error: `Unsupported file type: ${file.type || 'unknown'}.` }, { status: 415 })
  if (file.size > MAX_BYTES)
    return NextResponse.json({ error: 'File exceeds the 4 MB upload limit for analysis.' }, { status: 413 })

  const upstream = new FormData()
  upstream.append('file', file, file.name)
  upstream.append('mission', mission)
  upstream.append('analysisType', analysisType)

  try {
    const headers: Record<string, string> = {}
    if (process.env.RESQ_INFERENCE_API_KEY) headers.Authorization = `Bearer ${process.env.RESQ_INFERENCE_API_KEY}`
    const res = await fetch(endpoint, {
      method: 'POST',
      body: upstream,
      headers,
      signal: AbortSignal.timeout(55_000),
    })
    if (!res.ok) {
      return NextResponse.json(
        { error: `Inference service responded with status ${res.status}.` },
        { status: 502 },
      )
    }
    const data = (await res.json()) as { records?: unknown }
    const rawRecords = Array.isArray(data.records) ? data.records : []
    const records = rawRecords
      .slice(0, 500)
      .map((r, i) => (r && typeof r === 'object' ? normalize(r as Record<string, unknown>, i, mission) : null))
      .filter((r): r is ZoneRecord => r !== null)
    return NextResponse.json({ mode: 'model', records, rejected: rawRecords.length - records.length })
  } catch (err) {
    const timeout = err instanceof Error && err.name === 'TimeoutError'
    return NextResponse.json(
      { error: timeout ? 'Inference service timed out.' : 'Could not reach the inference service.' },
      { status: 502 },
    )
  }
}
