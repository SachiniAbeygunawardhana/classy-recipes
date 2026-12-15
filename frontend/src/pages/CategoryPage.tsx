import { Link, useParams } from 'react-router-dom'
import { api } from '../api'
import { categoryByPath } from '../categories'
import RecipeList from '../components/RecipeList'
import { ErrorMessage, Loading } from '../components/Status'
import { useAsync } from '../useAsync'
import NotFoundPage from './NotFoundPage'

export default function CategoryPage() {
  const category = categoryByPath(useParams().path)
  const { data, error, loading } = useAsync(
    () => (category ? api.recipes({ category: category.id }) : Promise.resolve([])),
    [category?.id],
  )
  if (!category) return <NotFoundPage />

  return (
    <>
      <Link to="/" className="back">← All categories</Link>
      <h1 className="page-title">
        <span aria-hidden="true">{category.emoji}</span> {category.label}
      </h1>
      {error && <ErrorMessage error={error} />}
      {loading && !data && <Loading />}
      {data && data.length === 0 && <p className="status">No recipes here yet.</p>}
      {data && data.length > 0 && <RecipeList recipes={data} />}
    </>
  )
}
