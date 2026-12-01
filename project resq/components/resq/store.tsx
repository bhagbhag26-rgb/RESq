'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { DEMO_MISSIONS, DEMO_RECORDS } from '@/lib/demo-data'
import { DEFAULT_WEIGHTS, rankRecords } from '@/lib/scoring'
import type { ScoredRecord, ScoringWeights, UploadItem, ZoneRecord } from '@/lib/types'

interface ResqState {
  inferenceConnected: boolean
  includeDemo: boolean
  setIncludeDemo: (v: boolean) => void
  records: ZoneRecord[]
  ranked: ScoredRecord[]
  missions: string[]
  weights: ScoringWeights
  setWeights: (w: ScoringWeights) => void
  resetWeights: () => void
  uploads: UploadItem[]
  addUpload: (u: UploadItem) => void
  updateUpload: (id: string, patch: Partial<UploadItem>) => void
  addModelRecords: (r: ZoneRecord[]) => void
  rank: (records: ZoneRecord[]) => ScoredRecord[]
}

const ResqContext = createContext<ResqState | null>(null)

export function ResqProvider({
  children,
  inferenceConnected,
}: {
  children: React.ReactNode
  inferenceConnected: boolean
}) {
  const [includeDemo, setIncludeDemo] = useState(true)
  const [modelRecords, setModelRecords] = useState<ZoneRecord[]>([])
  const [weights, setWeights] = useState<ScoringWeights>(DEFAULT_WEIGHTS)
  const [uploads, setUploads] = useState<UploadItem[]>([])

  const records = useMemo(
    () => [...(includeDemo ? DEMO_RECORDS : []), ...modelRecords],
    [includeDemo, modelRecords],
  )
  const ranked = useMemo(() => rankRecords(records, weights), [records, weights])
  const rank = useCallback((r: ZoneRecord[]) => rankRecords(r, weights), [weights])

  const missions = useMemo(() => {
    const set = new Set<string>(includeDemo ? DEMO_MISSIONS : [])
    modelRecords.forEach((r) => set.add(r.mission))
    uploads.forEach((u) => set.add(u.mission))
    return [...set]
  }, [includeDemo, modelRecords, uploads])

  const value: ResqState = {
    inferenceConnected,
    includeDemo,
    setIncludeDemo,
    records,
    ranked,
    missions,
    weights,
    setWeights,
    resetWeights: () => setWeights(DEFAULT_WEIGHTS),
    uploads,
    addUpload: (u) => setUploads((prev) => [u, ...prev]),
    updateUpload: (id, patch) =>
      setUploads((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u))),
    addModelRecords: (r) => setModelRecords((prev) => [...r, ...prev]),
    rank,
  }

  return <ResqContext.Provider value={value}>{children}</ResqContext.Provider>
}

export function useResq() {
  const ctx = useContext(ResqContext)
  if (!ctx) throw new Error('useResq must be used within ResqProvider')
  return ctx
}
