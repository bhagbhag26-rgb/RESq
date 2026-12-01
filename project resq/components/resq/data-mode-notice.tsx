'use client'

import { useResq } from './store'
import { Notice } from './ui'

export function DataModeNotice() {
  const { inferenceConnected, includeDemo, records } = useResq()
  const modelCount = records.filter((r) => r.source === 'model').length
  const demoCount = records.length - modelCount

  if (!includeDemo && modelCount === 0) {
    return (
      <Notice tone="info" title="No records displayed">
        DEMO records are hidden and no model predictions have been received yet. Toggle &quot;Show DEMO records&quot; in
        the header or run an analysis.
      </Notice>
    )
  }

  return (
    <Notice
      tone="demo"
      title={
        inferenceConnected
          ? `Showing ${modelCount} model prediction${modelCount === 1 ? '' : 's'} and ${demoCount} DEMO record${demoCount === 1 ? '' : 's'}`
          : `Demo mode — ${demoCount} hand-authored sample records, no live inference connected`
      }
    >
      Records tagged DEMO are illustrative samples written for this prototype. They are not AI output, not real
      incidents, and their map positions are not actual incident locations.
    </Notice>
  )
}
