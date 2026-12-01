import Link from 'next/link'
import { ScanSearch } from 'lucide-react'
import { DataModeNotice } from '@/components/resq/data-mode-notice'
import { DamageDistributionChart, MissionActivityChart } from '@/components/resq/overview/charts'
import { StatCards } from '@/components/resq/overview/stat-cards'
import { TopPriorities } from '@/components/resq/overview/top-priorities'
import { PageHeader } from '@/components/resq/ui'
import { buttonVariants } from '@/components/ui/button'

export default function OverviewPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Command overview"
        description="Situational summary across loaded missions. All figures are computed from the records currently displayed."
        actions={
          <Link href="/mission-analysis" className={buttonVariants({ size: 'lg' })}>
            <ScanSearch aria-hidden /> New analysis
          </Link>
        }
      />
      <DataModeNotice />
      <StatCards />
      <div className="grid gap-6 xl:grid-cols-2">
        <DamageDistributionChart />
        <MissionActivityChart />
      </div>
      <TopPriorities />
    </div>
  )
}
