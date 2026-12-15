import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, ApiError } from '../api'
import { useAuth } from '../auth'
import { categoryById } from '../categories'
import Icon from '../components/Icon'
import { formatMinutes } from '../components/RecipeList'
import CheckPanel from '../components/CheckPanel'
import { ErrorMessage, Loading } from '../components/Status'
import TriedBadge from '../components/TriedBadge'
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
  const { owner } = useAuth()
  // Reload when logging in or out: the owner also gets the "to check" data.
  const { data: r, error, loading } = useAsync(() => api.recipe(slug), [slug, owner])
  const { checked, toggle, reset } = useChecklist(slug)
  const wake = useWakeLock()
  const [photoIndex, setPhotoIndex] = useState(0)

  useEffect(() => {
    if (r) document.title = `${r.title} · Classy Cooking`
    return () => {
      document.title = 'Classy Cooking'
    }
  }, [r])

  if (error instanceof ApiError && error.status === 404) return <NotFoundPage />
  if (error) return <div className="wrap section"><ErrorMessage error={error} /></div>
  if (loading || !r) return <div className="wrap section"><Loading /></div>

  const cat = categoryById(r.category)
  const stats = [
    r.prepMinutes != null && { label: 'Prep', value: formatMinutes(r.prepMinutes) },
    r.cookMinutes != null && { label: 'Cook', value: formatMinutes(r.cookMinutes) },
    r.prepMinutes != null && r.cookMinutes != null && { label: 'Total', value: formatMinutes(r.prepMinutes + r.cookMinutes) },
    r.servings != null && { label: 'Serves', value: String(r.servings) },
  ].filter(Boolean) as { label: string; value: string }[]
  const ingredientCount = r.ingredients.filter((i) => !i.heading).length
  const photo = r.photos[Math.min(photoIndex, r.photos.length - 1)]

  return (
    <article className="recipe">
      <header className={`recipe-head${photo ? ' has-photo' : ''}`} style={{ background: cat.tint }}>
        <div className="wrap recipe-head-grid">
          <div className="recipe-head-text">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span aria-hidden="true">/</span>{' '}
            <Link to={`/category/${cat.path}`}>{cat.label}</Link>
          </nav>
          <h1 className="display" lang={langOf(r.title)}>{r.title}</h1>
          {r.description && <p className="page-sub" lang={langOf(r.description)}>{r.description}</p>}
          <TriedBadge tried={r.tried} className="tried-lg" />

          {stats.length > 0 && (
            <dl className="stats">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="actions">
            {wake.supported && (
              <button type="button" className={`btn btn-ghost${wake.active ? ' is-on' : ''}`} aria-pressed={wake.active} onClick={wake.toggle}>
                <Icon name="sun" size={18} /> {wake.active ? 'Screen stays on' : 'Keep screen on'}
              </button>
            )}
            <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
              <Icon name="printer" size={18} /> Print
            </button>
            {checked.size > 0 && (
              <button type="button" className="btn btn-ghost" onClick={reset}>
                <Icon name="reset" size={18} /> Clear ticks
              </button>
            )}
            {owner && (
              <Link to={`/recipes/${r.slug}/edit`} className="btn btn-primary">
                <Icon name="edit" size={18} /> Edit
              </Link>
            )}
          </div>
          </div>

          {photo && (
            <div className="gallery">
              <img className="gallery-main" src={photo.url} alt={r.title} />
              {r.photos.length > 1 && (
                <div className="gallery-thumbs">
                  {r.photos.map((p, i) => (
                    <button key={p.id} type="button" className={p === photo ? 'active' : undefined}
                            aria-label={`Show photo ${i + 1}`} aria-pressed={p === photo} onClick={() => setPhotoIndex(i)}>
                      <img src={p.thumbUrl} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {owner && r.review?.needsCheck && <div className="wrap"><CheckPanel key={r.slug} recipe={r} /></div>}

      <div className="wrap recipe-body">
        <aside className="panel ingredients">
          <h2 className="panel-title">
            Ingredients <span className="count">{ingredientCount}</span>
          </h2>
          <ul className="checklist">
            {r.ingredients.map((ing, i) =>
              ing.heading ? (
                <li key={i} className="group-heading" lang={langOf(ing.text)}>{ing.text}</li>
              ) : (
                <li key={i}>
                  <label className={checked.has(`i${i}`) ? 'done' : undefined}>
                    <input type="checkbox" checked={checked.has(`i${i}`)} onChange={() => toggle(`i${i}`)} />
                    <span className="box" aria-hidden="true"><Icon name="check" size={14} /></span>
                    <span lang={langOf(ing.text)}>{ing.text}</span>
                  </label>
                </li>
              ),
            )}
          </ul>
        </aside>

        <div className="method">
          <section>
            <h2 className="panel-title">Method</h2>
            <ol className="steps">
              {r.steps.map((step, i) => {
                const done = checked.has(`s${i}`)
                return (
                  <li key={i}>
                    <button type="button" className={`step${done ? ' done' : ''}`} aria-pressed={done} onClick={() => toggle(`s${i}`)}>
                      <span className="step-no" aria-hidden="true">
                        {done ? <Icon name="check" size={16} /> : String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="step-text" lang={langOf(step)}>{step}</span>
                    </button>
                  </li>
                )
              })}
            </ol>
            <p className="hint">Tap a step to mark it done.</p>
          </section>

          {r.tips.length > 0 && (
            <section className="tips">
              <h2 className="panel-title"><Icon name="bulb" size={20} /> Tips</h2>
              <ul>
                {r.tips.map((tip, i) => (
                  <li key={i} lang={langOf(tip)}>{tip}</li>
                ))}
              </ul>
            </section>
          )}

          {r.youtubeId && (
            <section className="video-block">
              <h2 className="panel-title">Watch</h2>
              <div className="video">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${r.youtubeId}`}
                  title={`Video: ${r.title}`}
                  loading="lazy"
                  allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <a className="link" href={r.youtubeUrl!} target="_blank" rel="noopener noreferrer">
                Open in YouTube <Icon name="external" size={15} />
              </a>
            </section>
          )}
        </div>
      </div>
    </article>
  )
}
