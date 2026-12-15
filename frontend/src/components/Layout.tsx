import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { CATEGORIES } from '../categories'
import Icon from './Icon'

export default function Layout() {
  const { pathname } = useLocation()
  const { owner, checked, logout } = useAuth()
  const navigate = useNavigate()
  // Braces matter: newer browsers return a Promise from scrollTo, which React would treat as a cleanup function.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  const categoryPath = pathname.match(/^\/category\/([^/]+)/)?.[1]
  const newHref = categoryPath ? `/new?category=${CATEGORIES.find((c) => c.path === categoryPath)?.id ?? ''}` : '/new'

  return (
    <>
      <header className="site-header">
        <div className="header-row wrap">
          <Link to="/" className="brand" aria-label="Classy Cooking home">
            <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="16" cy="16" r="15" />
              <path d="M8 16h16a8 8 0 0 1-16 0z" />
              <path d="M12 11.5c0-2 2-2 2-4M18 11.5c0-2 2-2 2-4" />
            </svg>
            <span className="brand-name">Classy Cooking</span>
          </Link>
          <div className="header-actions">
            <Link to="/search" className="icon-btn" aria-label="Search recipes" title="Search">
              <Icon name="search" />
            </Link>
            {checked && !owner && pathname !== '/login' && (
              <Link to={`/login?next=${encodeURIComponent(pathname)}`} className="btn btn-ghost btn-sm">
                <Icon name="user" size={16} /> Log in
              </Link>
            )}
            {owner && (
              <>
                <Link to={newHref} className="btn btn-primary btn-sm">
                  <Icon name="plus" size={16} /> <span className="hide-xs">New recipe</span>
                </Link>
                <button type="button" className="icon-btn" aria-label="Log out" title="Log out"
                        onClick={async () => { await logout(); navigate('/') }}>
                  <Icon name="logout" />
                </button>
              </>
            )}
          </div>
        </div>
        <nav className="cat-nav" aria-label="Categories">
          <ul className="wrap">
            {CATEGORIES.map((c) => (
              <li key={c.id}>
                <NavLink to={`/category/${c.path}`}>{c.label}</NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <span className="brand-name small">Classy Cooking</span>
          <span>
            Our family recipe book · © {new Date().getFullYear()}
          </span>
        </div>
      </footer>
    </>
  )
}
