import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, ApiError } from '../api'
import { categoryById } from '../categories'
import { formatMinutes } from '../components/RecipeList'
import { ErrorMessage, Loading } from '../components/Status'
import { langOf } from '../lang'
import { useAsync } from '../useAsync'
import { useWakeLock } from '../useWakeLock'
import NotFoundPage from './NotFoundPage'

/** Ticked ingredients/steps, remembered on this device only. */
function useChecklist(key: string) {
  const storageKey = `checked:${key}`
  const [checked, setChecked] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(storageKey) ?? '[]'))
    } catch {
      return new Set()
    }
  })
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify([...checked]))
  }, [storageKey, checked])
  const toggle = (id: string) =>
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  return { checked, toggle, reset: () => setChecked(new Set()) }
}

export default function RecipePage() {
  const slug = useParams().slug!
  const { data: r, error, loading } = useAsync(() => api.recipe(slug), [slug])
  const { checked, toggle, reset } = useChecklist(slug)
  const wake = useWakeLock()

  useEffect(() => {
    if (r) document.title = `${r.title} · Classy Cooking`
    return () => {
      document.title = 'Classy Cooking'
    }
  }, [r])

  if (error instanceof ApiError && error.status === 404) return <NotFoundPage />
  if (error) return <ErrorMessage error={error} />
  if (loading || !r) return <Loading />

  const cat = categoryById(r.category)
  const total = (r.prepMinutes ?? 0) + (r.cookMinutes ?? 0)

  return (
    <article className="recipe">
      <Link to={`/category/${cat.path}`} className="back">← {cat.label}</Link>
      <h1 className="page-title" lang={langOf(r.title)}>{r.title}</h1>
      {r.description && <p className="lead" lang={langOf(r.description)}>{r.description}</p>}

      <ul className="chips" aria-label="Recipe details">
        {r.servings != null && <li>🍽 Serves {r.servings}</li>}
        {r.prepMinutes != null && <li>🔪 Prep {formatMinutes(r.prepMinutes)}</li>}
        {r.cookMinutes != null && <li>🔥 Cook {formatMinutes(r.cookMinutes)}</li>}
        {r.prepMinutes != null && r.cookMinutes != null && <li>⏱ Total {formatMinutes(total)}</li>}
      </ul>

      <div className="toolbar">
        {wake.supported && (
          <button type="button" className={`btn ${wake.active ? 'on' : ''}`} aria-pressed={wake.active} onClick={wake.toggle}>
            {wake.active ? '☀️ Screen stays on' : '💡 Keep screen on'}
          </button>
        )}
        {checked.size > 0 && (
          <button type="button" className="btn" onClick={reset}>↺ Clear ticks</button>
        )}
      </div>

      <section className="card">
        <h2>Ingredients</h2>
        <ul className="checklist">
          {r.ingredients.map((ing, i) =>
            ing.heading ? (
              <li key={i} className="group-heading" lang={langOf(ing.text)}>{ing.text}</li>
            ) : (
              <li key={i}>
                <label className={checked.has(`i${i}`) ? 'done' : ''}>
                  <input type="checkbox" checked={checked.has(`i${i}`)} onChange={() => toggle(`i${i}`)} />
                  <span lang={langOf(ing.text)}>{ing.text}</span>
                </label>
              </li>
            ),
          )}
        </ul>
      </section>

      <section className="card">
        <h2>Steps</h2>
        <ol className="steps">
          {r.steps.map((step, i) => (
            <li key={i}>
              <button
                type="button"
                className={checked.has(`s${i}`) ? 'step done' : 'step'}
                aria-pressed={checked.has(`s${i}`)}
                onClick={() => toggle(`s${i}`)}
              >
                <span className="step-no" aria-hidden="true">{checked.has(`s${i}`) ? '✓' : i + 1}</span>
                <span lang={langOf(step)}>{step}</span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      {r.tips.length > 0 && (
        <section className="card tips">
          <h2>Tips</h2>
          <ul>
            {r.tips.map((tip, i) => (
              <li key={i} lang={langOf(tip)}>{tip}</li>
            ))}
          </ul>
        </section>
      )}

      {r.youtubeId && (
        <section className="card">
          <h2>Video</h2>
          <div className="video">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${r.youtubeId}`}
              title={`Video: ${r.title}`}
              loading="lazy"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <a href={r.youtubeUrl!} target="_blank" rel="noopener noreferrer">Open in YouTube ↗</a>
        </section>
      )}
    </article>
  )
}
