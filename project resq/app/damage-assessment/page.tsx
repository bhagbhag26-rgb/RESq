import type { Metadata } from 'next'
import { DamageRecords } from '@/components/resq/damage/damage-records'
import { DataModeNotice } from '@/components/resq/data-mode-notice'
import { PageHeader } from '@/components/resq/ui'

export const metadata: Metadata = { title: 'Damage Assessment · ResQ AI' }

export default function DamageAssessmentPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Damage assessment"
        description="Per-zone damage categories (No visible damage, Minor, Major, Destroyed) with confidence, supporting evidence and capture timestamp. DEMO and MODEL records are tagged individually."
      />
      <DataModeNotice />
      <DamageRecords />
    </div>
  )
}
