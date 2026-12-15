import { Link } from 'react-router-dom'
import { categoryById } from '../categories'
import { langOf } from '../lang'
import type { RecipeSummary } from '../types'

export default function RecipeList({ recipes, showCategory = false }: { recipes: RecipeSummary[]; showCategory?: boolean }) {
  return (
    <ul className="recipe-list">
      {recipes.map((r) => {
        const cat = categoryById(r.category)
        return (
          <li key={r.id}>
            <Link to={`/recipes/${r.slug}`} className="recipe-card">
              <span className="thumb" aria-hidden="true">{cat.emoji}</span>
              <span className="recipe-card-body">
                <span className="recipe-card-title" lang={langOf(r.title)}>{r.title}</span>
                {r.description && <span className="muted clamp" lang={langOf(r.description)}>{r.description}</span>}
                <span className="meta-line">
                  {showCategory && <span>{cat.label}</span>}
                  {r.totalMinutes != null && <span>⏱ {formatMinutes(r.totalMinutes)}</span>}
                  {r.hasVideo && <span>▶ Video</span>}
                </span>
              </span>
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
  return m % 60 ? `${h} h ${m % 60} min` : `${h} h`
}
