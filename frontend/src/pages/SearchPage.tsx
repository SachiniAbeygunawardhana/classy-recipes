import { useSearchParams } from 'react-router-dom'
import { api } from '../api'
import RecipeList from '../components/RecipeList'
import SearchBox from '../components/SearchBox'
import { ErrorMessage, Loading } from '../components/Status'
import { useAsync } from '../useAsync'

export default function SearchPage() {
  const q = useSearchParams()[0].get('q')?.trim() ?? ''
  const { data, error, loading } = useAsync(() => (q ? api.recipes({ q }) : Promise.resolve([])), [q])

  return (
    <>
      <section className="page-head plain">
        <div className="wrap">
          <h1 className="display">{q ? 'Search results' : 'Search'}</h1>
          <SearchBox key={q} initial={q} autoFocus={!q} large />
          {q && data && !loading && (
            <p className="page-sub">
              {data.length} {data.length === 1 ? 'recipe' : 'recipes'} for “{q}”
            </p>
          )}
        </div>
      </section>
      <section className="wrap section">
        {error && <ErrorMessage error={error} />}
        {loading && q && <Loading />}
        {!loading && data && q && data.length === 0 && (
          <p className="status">Nothing found. Try a single ingredient, like “coconut”.</p>
        )}
        {data && data.length > 0 && <RecipeList recipes={data} />}
      </section>
    </>
  )
}
