import { useState } from 'react'
import { api } from '../api'
import type { FormState } from '../recipeForm'
import { applyFix, Finding, findingsFrom, joinSegments, segmentsOf, shiftAfterFix, textOf } from '../spelling'

interface Props {
  form: FormState
  onChange: (form: FormState) => void
}

type State =
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'done'; findings: Finding[]; checked: number }
  | { kind: 'error'; message: string }

/** "Check spelling & grammar" for the editor: lists suggestions with one-tap fixes. Sinhala is skipped. */
export default function SpellCheck({ form, onChange }: Props) {
  const [state, setState] = useState<State>({ kind: 'idle' })
  const [ignored, setIgnored] = useState<Set<string>>(new Set())
  const [stale, setStale] = useState(false)

  const run = async () => {
    const segments = segmentsOf(form)
    if (segments.length === 0) {
      setState({ kind: 'done', findings: [], checked: 0 })
      return
    }
    const { text, starts } = joinSegments(segments)
    setState({ kind: 'checking' })
    setStale(false)
    try {
      const issues = await api.spellcheck(text)
      setState({ kind: 'done', findings: findingsFrom(segments, starts, issues, ignored), checked: segments.length })
    } catch (err) {
      setState({ kind: 'error', message: err instanceof Error ? err.message : 'Checking failed' })
    }
  }

  const fix = (f: Finding, replacement: string) => {
    if (state.kind !== 'done') return
    const next = applyFix(form, f, replacement)
    if (!next) {
      setStale(true)
      return
    }
    onChange(next)
    setState({ ...state, findings: shiftAfterFix(state.findings, f, replacement, textOf(next, f.segmentId)) })
  }

  const ignore = (f: Finding) => {
    if (state.kind !== 'done') return
    const word = f.word.toLowerCase()
    setIgnored((s) => new Set(s).add(word))
    setState({ ...state, findings: state.findings.filter((x) => x.word.toLowerCase() !== word) })
  }

  const goTo = (f: Finding) => {
    const el = document.getElementById(f.focusId) as HTMLInputElement | HTMLTextAreaElement | null
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el.focus({ preventScroll: true })
    el.setSelectionRange?.(f.start, f.start + f.word.length)
  }

  return (
    <section className="form-card spell-check" aria-live="polite">
      <div className="spell-head">
        <div>
          <h2 className="form-section-title">Spelling &amp; grammar</h2>
          <p className="small muted">Checks the English text (British spelling). Sinhala isn’t checked.</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={run} disabled={state.kind === 'checking'}>
          {state.kind === 'checking' ? 'Checking…' : state.kind === 'done' ? 'Check again' : 'Check spelling & grammar'}
        </button>
      </div>

      {state.kind === 'error' && <p className="field-error" role="alert">{state.message}</p>}
      {stale && <p className="field-error">That text has changed since the check. Tap “Check again”.</p>}

      {state.kind === 'done' && state.findings.length === 0 && (
        <p className="spell-ok">{state.checked === 0 ? 'No English text to check yet.' : 'No problems found.'}</p>
      )}

      {state.kind === 'done' && state.findings.length > 0 && (
        <>
          <p className="small muted">{state.findings.length} suggestion{state.findings.length === 1 ? '' : 's'}</p>
          <ul className="spell-list">
            {state.findings.map((f) => (
              <li key={f.key} className="spell-item">
                <button type="button" className="spell-where" onClick={() => goTo(f)}>{f.label}</button>
                <p className="spell-context">
                  {f.before}<mark>{f.word}</mark>{f.after}
                </p>
                <p className="small muted">{f.message}</p>
                <div className="spell-actions">
                  {f.replacements.map((r) => (
                    <button key={r} type="button" className="chip-btn" onClick={() => fix(f, r)}>
                      {r === '' ? '(remove)' : r}
                    </button>
                  ))}
                  <button type="button" className="chip-btn subtle" onClick={() => ignore(f)}>Ignore</button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
