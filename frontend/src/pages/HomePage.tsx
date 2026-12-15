import { Link } from 'react-router-dom'
import { api } from '../api'
import { CATEGORIES } from '../categories'
import SearchBox from '../components/SearchBox'
import { ErrorMessage } from '../components/Status'
import { useAsync } from '../useAsync'

export default function HomePage() {
  const { data, error } = useAsync(api.categories, [])
  const counts = new Map(data?.map((c) => [c.id, c.count]))

  return (
    <>
      <h1 className="page-title">What are we cooking?</h1>
      <SearchBox />
      {error && <ErrorMessage error={error} />}
      <ul className="category-grid">
        {CATEGORIES.map((c) => (
          <li key={c.id}>
            <Link to={`/category/${c.path}`} className="category-tile">
              <span className="emoji" aria-hidden="true">{c.emoji}</span>
              <span className="label">{c.label}</span>
              <span className="count">{data ? `${counts.get(c.id) ?? 0} recipes` : '\u00a0'}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
