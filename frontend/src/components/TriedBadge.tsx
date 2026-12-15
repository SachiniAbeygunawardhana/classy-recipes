import { triedById } from '../tried'
import type { TriedStatus } from '../types'

/** Coloured dot + text, so the meaning doesn't depend on colour alone. Renders nothing when not set. */
export default function TriedBadge({ tried, className = '' }: { tried: TriedStatus | null | undefined; className?: string }) {
  const t = triedById(tried)
  if (!t) return null
  return (
    <span className={`tried tried-${t.tone} ${className}`.trim()}>
      <span className="tried-dot" aria-hidden="true" />
      {t.label}
    </span>
  )
}
