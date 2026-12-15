import type { TriedStatus } from './types'

/** Labels and colours for the tried status, in the order shown in the editor. */
export const TRIED: { id: TriedStatus; label: string; tone: 'red' | 'yellow' | 'green' }[] = [
  { id: 'NOT_TRIED', label: 'Not tried yet', tone: 'red' },
  { id: 'NEEDS_TWEAKS', label: 'Tried, needs tweaks', tone: 'yellow' },
  { id: 'FINAL', label: 'Tried & finalized', tone: 'green' },
]

export const triedById = (id: TriedStatus | null | undefined) => TRIED.find((t) => t.id === id)
