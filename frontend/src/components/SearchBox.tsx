import { FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function SearchBox({ initial = '', autoFocus = false }: { initial?: string; autoFocus?: boolean }) {
  const [q, setQ] = useState(initial)
  const navigate = useNavigate()

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <form className="search" role="search" onSubmit={submit}>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search recipes or ingredients…"
        aria-label="Search recipes or ingredients"
        autoFocus={autoFocus}
        enterKeyHint="search"
      />
      <button type="submit" aria-label="Search">🔍</button>
    </form>
  )
}
