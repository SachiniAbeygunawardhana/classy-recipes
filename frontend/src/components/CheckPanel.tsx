import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import type { Recipe } from '../types'
import Icon from './Icon'

/**
 * Owner only: shown on a recipe imported from the book until the owner confirms it matches.
 * Lists the parts Claude couldn't read, and offers the next recipe to check afterwards.
 */
export default function CheckPanel({ recipe }: { recipe: Recipe }) {
  const [state, setState] = useState<'open' | 'saving' | 'done'>('open')
  const [next, setNext] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (!recipe.review?.needsCheck) return null

  const markChecked = async () => {
    setState('saving')
    setError(null)
    try {
      await api.markChecked(recipe.slug)
      const remaining = await api.toCheck().catch(() => [])
      setNext(remaining[0]?.slug ?? null)
      setState('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save')
      setState('open')
    }
  }

  if (state === 'done') {
    return (
      <section className="check-panel is-done" role="status">
        <p className="check-title"><Icon name="check" size={18} /> Marked as checked</p>
        <p className="check-links">
          {next ? <Link to={`/recipes/${next}`} className="btn btn-primary btn-sm">Next recipe to check <Icon name="arrowRight" size={16} /></Link>
            : <span>That was the last one. Everything is checked.</span>}
          <Link to="/to-check" className="link">To check list</Link>
        </p>
      </section>
    )
  }

  const notes = recipe.review.notes
  return (
    <section className="check-panel" aria-labelledby="check-title">
      <p className="check-title" id="check-title">Check this recipe against the book</p>
      {notes.length > 0 ? (
        <>
          <p className="small">Claude couldn’t read these parts (marked <strong>[?]</strong> in the recipe):</p>
          <ul className="check-notes">
            {notes.map((n, i) => <li key={i}>{n}</li>)}
          </ul>
        </>
      ) : (
        <p className="small">Compare it with the book page. Fix anything with Edit, then mark it as checked.</p>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="check-actions">
        <Link to={`/recipes/${recipe.slug}/edit`} className="btn btn-ghost btn-sm"><Icon name="edit" size={16} /> Edit</Link>
        <button type="button" className="btn btn-primary btn-sm" onClick={markChecked} disabled={state === 'saving'}>
          <Icon name="check" size={16} /> {state === 'saving' ? 'Saving…' : 'Mark as checked'}
        </button>
      </div>
    </section>
  )
}
