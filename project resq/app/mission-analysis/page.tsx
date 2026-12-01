import type { Metadata } from 'next'
import { UploadLog } from '@/components/resq/mission/upload-log'
import { UploadPanel } from '@/components/resq/mission/upload-panel'
import { IntegrationInfo } from '@/components/resq/mission/integration-info'
import { PageHeader } from '@/components/resq/ui'

export const metadata: Metadata = { title: 'Mission Analysis · ResQ AI' }

export default function MissionAnalysisPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Mission analysis"
        description="Upload satellite or UAV imagery, assign it to a mission and choose an analysis type. Real predictions are only produced when an inference service is connected."
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <UploadPanel />
        <div className="flex flex-col gap-6">
          <UploadLog />
          <IntegrationInfo />
        </div>
      </div>
    </div>
  )
}
