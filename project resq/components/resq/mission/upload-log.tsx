'use client'

import { CheckCircle2, CircleSlash, Inbox, Loader2, XCircle } from 'lucide-react'
import { formatBytes, formatTimestamp } from '@/lib/format'
import { useResq } from '../store'
import { EmptyState, Panel } from '../ui'

const STATUS = {
  'queued-demo': { label: 'Not analysed (demo)', icon: CircleSlash, className: 'text-warning' },
  analyzing: { label: 'Analysing', icon: Loader2, className: 'text-primary [&_svg]:animate-spin' },
  complete: { label: 'Complete', icon: CheckCircle2, className: 'text-success' },
  error: { label: 'Failed', icon: XCircle, className: 'text-destructive' },
} as const

export function UploadLog() {
  const { uploads } = useResq()
  return (
    <Panel title="Session upload log" description="Uploads in this browser session. Cleared when the page is reloaded.">
      {uploads.length === 0 ? (
        <EmptyState icon={Inbox} title="No uploads yet" description="Files you submit appear here with their analysis status." />
      ) : (
        <ul className="flex flex-col gap-2">
          {uploads.map((u) => {
            const s = STATUS[u.status]
            return (
              <li key={u.id} className="rounded-lg border bg-muted/30 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{u.fileName}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {u.mission} · {u.analysisType}
                    </p>
                  </div>
                  <span className={`flex shrink-0 items-center gap-1 text-xs font-medium ${s.className}`}>
                    <s.icon className="size-3.5" aria-hidden />
                    {s.label}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{u.message}</p>
                <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                  {u.id} · {formatBytes(u.fileSize)} · {formatTimestamp(u.createdAt)}
                </p>
              </li>
            )
          })}
        </ul>
      )}
    </Panel>
  )
}
