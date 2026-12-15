import { FormEvent, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError } from '../api'
import { useAuth } from '../auth'

export default function LoginPage() {
  const { owner, login } = useAuth()
  const navigate = useNavigate()
  const next = useSearchParams()[0].get('next')
  const target = next && next.startsWith('/') && !next.startsWith('//') ? next : '/'
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (owner && !busy) return <Navigate to={target} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await login(username.trim(), password)
      navigate(target, { replace: true })
    } catch (err) {
      setError(err instanceof ApiError && err.status !== 0 ? err.message : 'Could not log in. Check your connection.')
      setBusy(false)
    }
  }

  return (
    <section className="wrap section auth">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">Owner</p>
        <h1 className="display small">Log in</h1>
        <p className="muted small">Only the owner can add or change recipes.</p>
        <div className="field">
          <label className="field-label" htmlFor="username">Username</label>
          <input id="username" className="input" autoComplete="username" autoCapitalize="none" required
                 value={username} onChange={(e) => setUsername(e.target.value)} />
        </div>
        <div className="field">
          <label className="field-label" htmlFor="password">Password</label>
          <input id="password" className="input" type="password" autoComplete="current-password" required
                 value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p className="field-error" role="alert">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block" disabled={busy || !username || !password}>
          {busy ? 'Logging in…' : 'Log in'}
        </button>
        <p className="small muted">You’ll stay logged in on this device for 30 days.</p>
      </form>
    </section>
  )
}
