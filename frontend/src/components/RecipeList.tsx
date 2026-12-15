import { Link } from 'react-router-dom'
import { categoryById } from '../categories'
import { langOf } from '../lang'
import type { RecipeSummary } from '../types'
import Icon from './Icon'
import TriedBadge from './TriedBadge'

/** Grid of recipe cards. Until photos exist, the image area shows the title's initial on the category tint. */
export default function RecipeList({ recipes, showCategory = true }: { recipes: RecipeSummary[]; showCategory?: boolean }) {
  return (
    <ul className="recipe-grid">
      {recipes.map((r) => {
        const cat = categoryById(r.category)
        return (
          <li key={r.id}>
            <Link to={`/recipes/${r.slug}`} className="recipe-card">
              <div className="recipe-card-media" style={{ background: cat.tint }}>
                {r.coverUrl ? (
                  <img src={r.coverUrl} alt="" loading="lazy" />
                ) : (
                  <span className="monogram" lang={langOf(r.title)} aria-hidden="true">
                    {Array.from(r.title)[0]}
                  </span>
                )}
                {r.hasVideo && (
                  <span className="badge"><Icon name="play" size={12} /> Video</span>
                )}
              </div>
              <div className="recipe-card-body">
                {showCategory && <span className="eyebrow">{cat.label}</span>}
                <h3 className="recipe-card-title" lang={langOf(r.title)}>{r.title}</h3>
                {r.description && <p className="recipe-card-desc" lang={langOf(r.description)}>{r.description}</p>}
                {(r.totalMinutes != null || r.tried) && (
                  <span className="meta">
                    {r.totalMinutes != null && <span className="meta-item"><Icon name="clock" size={15} /> {formatMinutes(r.totalMinutes)}</span>}
                    <TriedBadge tried={r.tried} />
                  </span>
                )}
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function formatMinutes(m: number) {
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  return m % 60 ? `${h} hr ${m % 60} min` : `${h} hr`
}
