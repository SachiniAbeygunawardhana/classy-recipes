import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../auth'
import { useAsync } from '../useAsync'
import Icon from './Icon'

/** Owner only: a reminder on the home page while recipes from the book still need checking. */
export default function ToCheckBanner() {
  const { owner } = useAuth()
  const { data } = useAsync(() => (owner ? api.toCheck() : Promise.resolve([])), [owner])
  if (!owner || !data?.length) return null
  return (
    <div className="wrap">
      <Link to="/to-check" className="check-banner">
        <span><strong>{data.length}</strong> {data.length === 1 ? 'recipe' : 'recipes'} to check against the book</span>
        <Icon name="arrowRight" size={18} />
      </Link>
    </div>
  )
}
