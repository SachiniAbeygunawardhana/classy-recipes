import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="status">
      <h1 className="page-title">Page not found</h1>
      <Link to="/">Back to all recipes</Link>
    </div>
  )
}
