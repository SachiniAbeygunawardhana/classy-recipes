import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'

export default function Layout() {
  const { pathname } = useLocation()
  useEffect(() => window.scrollTo(0, 0), [pathname])

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand" aria-label="Classy Cooking home">
          <img src="/favicon.svg" alt="" width={28} height={28} />
          <span>Classy Cooking</span>
        </Link>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  )
}
