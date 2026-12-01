import type { Metadata } from 'next'
import { MapView } from '@/components/resq/map/map-view'
import { PageHeader } from '@/components/resq/ui'

export const metadata: Metadata = { title: 'Geospatial Map · ResQ AI' }

export default function MapPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Geospatial map"
        description="OpenStreetMap basemap with zones that carry supplied coordinates. Records without valid coordinates are listed but never plotted."
      />
      <MapView />
    </div>
  )
}
