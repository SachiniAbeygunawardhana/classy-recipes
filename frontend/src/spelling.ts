import type { FormState, Row } from './recipeForm'

/** One editable piece of text in the recipe form. */
export interface Segment {
  id: string // 'title' | 'description' | 'ingredients:<rowKey>' | 'steps:<rowKey>' | 'tips:<rowKey>'
  label: string // shown to the owner, e.g. "Step 3"
  focusId: string // element id of the input
  text: string
}

/** What the server returns (LanguageTool match, offsets into the joined text). */
export interface Issue {
  offset: number
  length: number
  message: string
  rule: string
  type: string
  replacements: string[]
}

export interface Finding {
  key: string
  segmentId: string
  label: string
  focusId: string
  start: number // within the segment text
  word: string
  before: string // a little context either side, for display
  after: string
  message: string
  replacements: string[]
  spelling: boolean
}

const SINHALA = /[඀-෿]/
const LATIN = /[A-Za-z]/
export const SEPARATOR = '\n\n'

/** Recipe words and Sri Lankan names the English dictionary doesn't know. */
const KNOWN_WORDS = new Set(
  `tsp tbsp choc mins hrs hr min ml kg temp approx
   milo milkmaid kothmale keels motha anchor samba nadu kurakkan garcinia goraka jaggery kithul treacle
   concasse ganache biriyani biryani raita sambol pol kiribath kavum kokis helapa mallum pahi watalappan
   devilled airfryer airfry rampe pandan maldive umbalakada thuna paha kochchi papadam string hoppers
   lunu miris kaha kurundu karapincha amma akka shani`
    .split(/\s+/)
    .filter(Boolean),
)

function rowSegments(kind: 'ingredients' | 'steps' | 'tips', rows: Row[], noun: string): Segment[] {
  let n = 0
  return rows.map((r) => {
    if (!r.heading) n++
    return {
      id: `${kind}:${r.key}`,
      label: r.heading ? `${noun} heading` : `${noun} ${n}`,
      focusId: r.key,
      text: r.text,
    }
  })
}

/** The text worth checking: English or mixed fields (Sinhala-only text is skipped). */
export function segmentsOf(form: FormState): Segment[] {
  return [
    { id: 'title', label: 'Title', focusId: 'f-title', text: form.title },
    { id: 'description', label: 'Description', focusId: 'f-description', text: form.description },
    ...rowSegments('ingredients', form.ingredients, 'Ingredient'),
    ...rowSegments('steps', form.steps, 'Step'),
    ...rowSegments('tips', form.tips, 'Tip'),
  ].filter((s) => s.text.trim() !== '' && LATIN.test(s.text))
}

/** Joins the segments into one text for a single request, remembering where each one starts. */
export function joinSegments(segments: Segment[]): { text: string; starts: number[] } {
  const starts: number[] = []
  let text = ''
  segments.forEach((s, i) => {
    if (i > 0) text += SEPARATOR
    starts.push(text.length)
    text += s.text
  })
  return { text, starts }
}

/** A little text either side of the word, with … where it was cut. */
export function contextOf(text: string, start: number, length: number): { before: string; after: string } {
  const from = Math.max(0, start - 30)
  const to = Math.min(text.length, start + length + 30)
  return {
    before: (from > 0 ? '…' : '') + text.slice(from, start),
    after: text.slice(start + length, to) + (to < text.length ? '…' : ''),
  }
}

export function isIgnorable(word: string, spelling: boolean, ignored: Set<string>): boolean {
  if (SINHALA.test(word) || word.includes('[?]')) return true
  const w = word.toLowerCase()
  return ignored.has(w) || (spelling && KNOWN_WORDS.has(w))
}

/** Maps the server's issues back to the field they belong to and drops the noise. */
export function findingsFrom(segments: Segment[], starts: number[], issues: Issue[], ignored: Set<string>): Finding[] {
  const out: Finding[] = []
  for (const issue of issues) {
    let i = starts.length - 1
    while (i > 0 && starts[i] > issue.offset) i--
    const seg = segments[i]
    if (!seg) continue
    const start = issue.offset - starts[i]
    const end = start + issue.length
    if (start < 0 || end > seg.text.length) continue // spans a separator
    const word = seg.text.slice(start, end)
    const spelling = issue.type === 'misspelling' && issue.rule.startsWith('MORFOLOGIK')
    if (isIgnorable(word, spelling, ignored)) continue
    out.push({
      key: `${seg.id}@${start}`,
      segmentId: seg.id,
      label: seg.label,
      focusId: seg.focusId,
      start,
      word,
      ...contextOf(seg.text, start, word.length),
      message: issue.message,
      replacements: issue.replacements.slice(0, 3),
      spelling,
    })
  }
  return out
}

function replaceAt(text: string, start: number, word: string, replacement: string): string | null {
  if (text.slice(start, start + word.length) !== word) return null
  return text.slice(0, start) + replacement + text.slice(start + word.length)
}

/** Applies one suggestion. Returns null if the text changed since the check (run it again then). */
export function applyFix(form: FormState, f: Finding, replacement: string): FormState | null {
  if (f.segmentId === 'title' || f.segmentId === 'description') {
    const next = replaceAt(form[f.segmentId], f.start, f.word, replacement)
    return next === null ? null : { ...form, [f.segmentId]: next }
  }
  const [kind, key] = f.segmentId.split(':') as ['ingredients' | 'steps' | 'tips', string]
  const rows = form[kind]
  const row = rows.find((r) => r.key === key)
  if (!row) return null
  const next = replaceAt(row.text, f.start, f.word, replacement)
  if (next === null) return null
  return { ...form, [kind]: rows.map((r) => (r.key === key ? { ...r, text: next } : r)) }
}

/** After a fix, moves the later findings in the same field by the change in length and refreshes their context. */
export function shiftAfterFix(findings: Finding[], fixed: Finding, replacement: string, newText: string): Finding[] {
  const delta = replacement.length - fixed.word.length
  return findings
    .filter((f) => f.key !== fixed.key)
    .map((f) => {
      if (f.segmentId !== fixed.segmentId) return f
      const start = f.start > fixed.start ? f.start + delta : f.start
      return { ...f, start, key: `${f.segmentId}@${start}`, ...contextOf(newText, start, f.word.length) }
    })
}

/** The current text of the field a finding belongs to. */
export function textOf(form: FormState, segmentId: string): string {
  if (segmentId === 'title' || segmentId === 'description') return form[segmentId]
  const [kind, key] = segmentId.split(':') as ['ingredients' | 'steps' | 'tips', string]
  return form[kind].find((r) => r.key === key)?.text ?? ''
}
