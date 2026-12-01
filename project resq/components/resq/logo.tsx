import { Radar } from 'lucide-react'

export function Logo() {
  return (
    <span className="flex size-8 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
      <Radar className="size-4 text-primary" aria-hidden />
    </span>
  )
}
