import { Link, Navigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth'
import RecipeList from '../components/RecipeList'
import { ErrorMessage, Loading } from '../components/Status'
import { useAsync } from '../useAsync'

/** Owner only: recipes imported from the book that haven't been compared with the book yet. */
export default function ToCheckPage() {
  const { owner, checked } = useAuth()
  if (!checked) return <div className="wrap section"><Loading /></div>
  if (!owner) return <Navigate to="/login?next=%2Fto-check" replace />
  return <ToCheckList />
}

function ToCheckList() {
  const { data, error, loading } = useAsync(api.toCheck, [])
  return (
    <>
      <section className="page-head plain">
        <div className="wrap">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link> <span aria-hidden="true">/</span> <span>To check</span>
          </nav>
          <h1 className="display">To check</h1>
          <p className="page-sub">
            Recipes copied from the book. Open each one, compare it with the page, then tap “Mark as checked”.
            Only you can see this list.
          </p>
        </div>
      </section>
      <section className="wrap section">
        {error && <ErrorMessage error={error} />}
        {loading && !data && <Loading />}
        {data && data.length === 0 && <p className="status">All recipes are checked.</p>}
        {data && data.length > 0 && <RecipeList recipes={data} />}
      </section>
    </>
  )
}
