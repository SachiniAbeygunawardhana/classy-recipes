import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from './Icon'

export default function SearchBox({ initial = '', autoFocus = false, large = false }: { initial?: string; autoFocus?: boolean; large?: boolean }) {
  const [q, setQ] = useState(initial)
  const navigate = useNavigate()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <form className={`search${large ? ' large' : ''}`} role="search" onSubmit={submit}>
      <Icon name="search" className="search-icon" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search recipes or ingredients"
        aria-label="Search by recipe or ingredient"
        autoFocus={autoFocus}
        enterKeyHint="search"
      />
      <button type="submit" className="btn btn-primary">Search</button>
    </form>
  )
}
