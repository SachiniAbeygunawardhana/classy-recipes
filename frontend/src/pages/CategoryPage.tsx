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
      <section className="page-head" style={{ background: category.tint }}>
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span aria-hidden="true">/</span> <span>{category.label}</span>
          </nav>
          <h1 className="display">{category.label}</h1>
          <p className="page-sub">
            {category.blurb}
            {data && ` · ${data.length} ${data.length === 1 ? 'recipe' : 'recipes'}`}
          </p>
        </div>
      </section>
      <section className="wrap section">
        {error && <ErrorMessage error={error} />}
        {loading && !data && <Loading />}
        {data && data.length === 0 && <p className="status">No recipes here yet.</p>}
        {data && data.length > 0 && <RecipeList recipes={data} showCategory={false} />}
      </section>
    </>
  )
}
