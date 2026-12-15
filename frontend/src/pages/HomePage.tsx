import { Link } from 'react-router-dom'
import { api } from '../api'
import { CATEGORIES } from '../categories'
import Icon from '../components/Icon'
import RecipeList from '../components/RecipeList'
import SearchBox from '../components/SearchBox'
import ToCheckBanner from '../components/ToCheckBanner'
import { ErrorMessage } from '../components/Status'
import { useAsync } from '../useAsync'

const plural = (n: number) => `${n} ${n === 1 ? 'recipe' : 'recipes'}`

export default function HomePage() {
  const cats = useAsync(api.categories, [])
  const all = useAsync(() => api.recipes({}), [])
  const counts = new Map(cats.data?.map((c) => [c.id, c.count]))
  const total = cats.data?.reduce((sum, c) => sum + c.count, 0)
  const recent = all.data ? [...all.data].sort((a, b) => b.id - a.id).slice(0, 6) : []

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <p className="eyebrow">Our family recipe book</p>
          <h1 className="display">Good food, written down.</h1>
          <p className="hero-sub">
            {total != null ? plural(total) : 'Recipes'} from everyday curries to celebration cakes — easy to find, easy to cook.
          </p>
          <SearchBox large />
        </div>
      </section>

      <ToCheckBanner />

      <section className="wrap section">
        <div className="section-head">
          <h2 className="section-title">Browse by category</h2>
        </div>
        {cats.error && <ErrorMessage error={cats.error} />}
        <ul className="category-grid">
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <Link to={`/category/${c.path}`} className="category-card" style={{ background: c.tint }}>
                <span className="category-name">{c.label}</span>
                <span className="category-blurb">{c.blurb}</span>
                <span className="category-foot">
                  <span>{cats.data ? plural(counts.get(c.id) ?? 0) : '\u00a0'}</span>
                  <Icon name="arrowRight" size={18} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {recent.length > 0 && (
        <section className="wrap section">
          <div className="section-head">
            <h2 className="section-title">Recently added</h2>
          </div>
          <RecipeList recipes={recent} />
        </section>
      )}
    </>
  )
}
