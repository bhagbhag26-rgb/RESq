import { Panel } from '../ui'

const sample = `{
  "records": [{
    "zoneName": "Tile 14-07",
    "damage": "major",
    "confidence": 0.82,
    "evidence": "Roof collapse on 3 structures",
    "peopleDetected": 2,
    "buildingsAffected": 3,
    "roadsDamaged": 1,
    "roadAccess": "restricted",
    "disasterSeverity": 4,
    "coordinates": { "lat": 0.0, "lng": 0.0 }
  }]
}`

export function IntegrationInfo() {
  return (
    <Panel title="Connecting a model" description="How real inference is wired into this prototype.">
      <ol className="flex list-decimal flex-col gap-2 pl-4 text-sm leading-relaxed text-muted-foreground">
        <li>
          Set <code className="rounded bg-muted px-1 font-mono text-xs text-foreground">RESQ_INFERENCE_URL</code>{' '}
          (and optionally <code className="rounded bg-muted px-1 font-mono text-xs text-foreground">RESQ_INFERENCE_API_KEY</code>) in project
          environment variables.
        </li>
        <li>The server forwards the file as multipart form data and validates the JSON response.</li>
        <li>Coordinates are only shown on the map when the service supplies valid values.</li>
      </ol>
      <pre className="mt-4 overflow-x-auto rounded-lg bg-muted/60 p-3 font-mono text-[11px] leading-relaxed text-foreground">
        {sample}
      </pre>
    </Panel>
  )
}
