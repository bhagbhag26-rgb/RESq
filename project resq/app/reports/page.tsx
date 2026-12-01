import type { Metadata } from 'next'
import { ReportsView } from '@/components/resq/reports/reports-view'
import { PageHeader } from '@/components/resq/ui'

export const metadata: Metadata = { title: 'Reports · ResQ AI' }

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Reports"
        description="Mission summary and exports. CSV includes every record in scope; GeoJSON includes only records with valid coordinates."
      />
      <ReportsView />
    </div>
  )
}
