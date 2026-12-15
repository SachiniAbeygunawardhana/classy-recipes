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
      <SearchBox key={q} initial={q} />
      {q && <h1 className="page-title small">Results for “{q}”</h1>}
      {error && <ErrorMessage error={error} />}
      {loading && <Loading />}
      {!loading && data && q && data.length === 0 && <p className="status">No recipes found. Try another word.</p>}
      {data && data.length > 0 && <RecipeList recipes={data} showCategory />}
    </>
  )
}
