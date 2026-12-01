'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { FileImage, FileVideo, Loader2, ScanSearch, UploadCloud, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ANALYSIS_TYPES } from '@/lib/demo-data'
import { formatBytes } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ZoneRecord } from '@/lib/types'
import { useResq } from '../store'
import { Notice, Panel, SelectField } from '../ui'

const ACCEPT = 'image/png,image/jpeg,image/webp,image/tiff,video/mp4,video/webm,video/quicktime'
const ACCEPT_RE = /^(image\/(png|jpeg|webp|tiff)|video\/(mp4|webm|quicktime))$/
const MAX_PREVIEW = 200 * 1024 * 1024
const MAX_ANALYSIS = 4 * 1024 * 1024
const NEW_MISSION = '__new__'

export function UploadPanel() {
  const { missions, inferenceConnected, addUpload, updateUpload, addModelRecords } = useResq()
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [missionChoice, setMissionChoice] = useState<string>(missions[0] ?? NEW_MISSION)
  const [newMission, setNewMission] = useState('')
  const [analysisType, setAnalysisType] = useState<string>(ANALYSIS_TYPES[0])
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<{ tone: 'info' | 'demo' | 'warning'; title: string; body: string } | null>(null)

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const selectFile = (f: File | undefined | null) => {
    setResult(null)
    if (!f) return
    if (!ACCEPT_RE.test(f.type)) {
      setError(`"${f.name}" is not a supported format. Use PNG, JPEG, WebP, TIFF, MP4, WebM or MOV.`)
      return
    }
    if (f.size > MAX_PREVIEW) {
      setError(`"${f.name}" is ${formatBytes(f.size)}. The maximum file size is 200 MB.`)
      return
    }
    setError(null)
    setFile(f)
    setPreviewUrl(URL.createObjectURL(f))
  }

  const clearFile = () => {
    setFile(null)
    setPreviewUrl(null)
    setError(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const mission = missionChoice === NEW_MISSION ? newMission.trim() : missionChoice
  const isVideo = file?.type.startsWith('video/')
  const tooLargeForAnalysis = !!file && file.size > MAX_ANALYSIS

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) return setError('Select an image or video to analyse.')
    if (!mission) return setError('Enter a mission name.')

    const id = `UP-${Date.now().toString(36).toUpperCase()}`
    const base = {
      id,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
      mission,
      analysisType,
      createdAt: new Date().toISOString(),
      recordsReturned: 0,
    }

    if (!inferenceConnected) {
      addUpload({
        ...base,
        status: 'queued-demo',
        message: 'Not analysed — no inference service connected. No predictions were generated.',
      })
      setResult({
        tone: 'demo',
        title: 'Logged in demo mode — no analysis performed',
        body: 'The file was added to the mission log, but no model is connected, so no damage, people or road predictions were created. Connect an inference service via RESQ_INFERENCE_URL to enable real analysis.',
      })
      return
    }

    if (tooLargeForAnalysis) {
      return setError('Files sent for analysis must be 4 MB or smaller. Compress the image or trim the video.')
    }

    setSubmitting(true)
    addUpload({ ...base, status: 'analyzing', message: 'Sending to inference service…' })
    try {
      const body = new FormData()
      body.append('file', file)
      body.append('mission', mission)
      body.append('analysisType', analysisType)
      const res = await fetch('/api/analyze', { method: 'POST', body })
      const data = (await res.json().catch(() => ({}))) as { records?: ZoneRecord[]; error?: string; rejected?: number }
      if (!res.ok) throw new Error(data.error ?? `Analysis failed (status ${res.status}).`)
      const records = data.records ?? []
      addModelRecords(records)
      updateUpload(id, {
        status: 'complete',
        recordsReturned: records.length,
        message:
          records.length > 0
            ? `${records.length} prediction${records.length === 1 ? '' : 's'} received${data.rejected ? `, ${data.rejected} rejected as invalid` : ''}.`
            : 'The service returned no valid predictions for this file.',
      })
      setResult({
        tone: 'info',
        title: `Analysis complete — ${records.length} model prediction${records.length === 1 ? '' : 's'}`,
        body: 'Predictions are tagged MODEL and appear in Damage Assessment, Priorities, Map (when coordinates are supplied) and Reports.',
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected error during analysis.'
      updateUpload(id, { status: 'error', message })
      setResult({ tone: 'warning', title: 'Analysis failed', body: message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Panel title="Upload imagery" description="Satellite scenes or UAV stills/video for a selected mission.">
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        {!inferenceConnected && (
          <Notice tone="demo" title="DEMO MODE — no inference service connected">
            You can upload and preview media, but no AI analysis will run and no predictions will be fabricated.
          </Notice>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            id="mission"
            label="Mission"
            value={missionChoice}
            onChange={setMissionChoice}
            options={[...missions.map((m) => ({ value: m, label: m })), { value: NEW_MISSION, label: '+ New mission…' }]}
          />
          <SelectField
            id="analysis-type"
            label="Analysis type"
            value={analysisType}
            onChange={setAnalysisType}
            options={ANALYSIS_TYPES.map((t) => ({ value: t, label: t }))}
          />
        </div>

        {missionChoice === NEW_MISSION && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="new-mission" className="text-xs font-medium text-muted-foreground">
              New mission name
            </label>
            <input
              id="new-mission"
              value={newMission}
              onChange={(e) => setNewMission(e.target.value)}
              maxLength={80}
              placeholder="e.g. North Valley UAV Survey 02"
              className="h-9 rounded-lg border border-input bg-secondary px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>
        )}

        {!file ? (
          <label
            htmlFor={inputId}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragging(false)
              selectFile(e.dataTransfer.files?.[0])
            }}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-within:ring-3 focus-within:ring-ring/50',
              dragging ? 'border-primary bg-primary/5' : 'border-input hover:border-primary/60 hover:bg-muted/40',
            )}
          >
            <UploadCloud className="size-8 text-primary" aria-hidden />
            <span className="text-sm font-medium text-foreground">Drop a file here or click to browse</span>
            <span className="text-xs text-muted-foreground">
              PNG, JPEG, WebP, TIFF, MP4, WebM, MOV · preview up to 200 MB · analysis up to 4 MB
            </span>
            <input
              ref={inputRef}
              id={inputId}
              type="file"
              accept={ACCEPT}
              className="sr-only"
              onChange={(e) => selectFile(e.target.files?.[0])}
            />
          </label>
        ) : (
          <div className="overflow-hidden rounded-xl border">
            <div className="flex aspect-video items-center justify-center bg-black">
              {previewUrl &&
                (isVideo ? (
                  <video src={previewUrl} controls className="h-full w-full object-contain">
                    <track kind="captions" />
                  </video>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={previewUrl} alt={`Preview of ${file.name}`} className="h-full w-full object-contain" />
                ))}
            </div>
            <div className="flex items-center gap-3 border-t px-3 py-2.5">
              {isVideo ? (
                <FileVideo className="size-4 shrink-0 text-primary" aria-hidden />
              ) : (
                <FileImage className="size-4 shrink-0 text-primary" aria-hidden />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-foreground">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {file.type} · {formatBytes(file.size)}
                  {tooLargeForAnalysis && inferenceConnected && ' · too large to send for analysis'}
                </p>
              </div>
              <Button type="button" variant="ghost" size="icon-sm" onClick={clearFile} aria-label="Remove file">
                <X />
              </Button>
            </div>
          </div>
        )}

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <div aria-live="polite">{result && <Notice tone={result.tone} title={result.title}>{result.body}</Notice>}</div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {file && (
            <Button type="button" variant="outline" size="lg" onClick={clearFile} disabled={submitting}>
              Clear
            </Button>
          )}
          <Button type="submit" size="lg" disabled={!file || submitting}>
            {submitting ? <Loader2 className="animate-spin" aria-hidden /> : <ScanSearch aria-hidden />}
            {submitting ? 'Analysing…' : inferenceConnected ? 'Run analysis' : 'Log upload (demo mode)'}
          </Button>
        </div>
      </form>
    </Panel>
  )
}
