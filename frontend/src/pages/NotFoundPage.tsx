import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="wrap section status">
      <p className="eyebrow">404</p>
      <h1 className="display">Page not found</h1>
      <p><Link to="/" className="btn btn-primary">Back to all recipes</Link></p>
    </section>
  )
}
