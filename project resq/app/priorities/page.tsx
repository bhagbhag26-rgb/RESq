import type { Metadata } from 'next'
import { DataModeNotice } from '@/components/resq/data-mode-notice'
import { PriorityBoard } from '@/components/resq/priorities/priority-board'
import { ScoringPanel } from '@/components/resq/priorities/scoring-panel'
import { PageHeader } from '@/components/resq/ui'

export const metadata: Metadata = { title: 'Emergency Priorities · ResQ AI' }

export default function PrioritiesPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Emergency priorities"
        description="Affected zones ranked by an illustrative weighted score: human safety 30%, building damage 25%, disaster severity 20%, road accessibility 15%, critical-facility proximity 10%."
      />
      <DataModeNotice />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <PriorityBoard />
        <div className="xl:sticky xl:top-24 xl:self-start">
          <ScoringPanel />
        </div>
      </div>
    </div>
  )
}
