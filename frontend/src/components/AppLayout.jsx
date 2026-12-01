import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { getUser, logout } from '../auth'
import './AppLayout.css'

const navByRole = {
  DONOR: [
    { to: '/donor', label: 'Dashboard', end: true },
    { to: '/donor/donations', label: 'My donations', end: true },
    { to: '/donor/donations/new', label: 'Add donation', end: true },
    { to: '/donor/requests', label: 'Requests received', end: true },
    { to: '/donor/profile', label: 'Profile', end: true },
  ],
  RECIPIENT: [
    { to: '/recipient', label: 'Dashboard', end: true },
    { to: '/recipient/food', label: 'Find food', end: true },
    { to: '/recipient/requests', label: 'My requests', end: true },
    { to: '/recipient/profile', label: 'Profile', end: true },
  ],
  VOLUNTEER: [
    { to: '/volunteer', label: 'Dashboard', end: true },
    { to: '/volunteer/assignments', label: 'Assignments', end: true },
    { to: '/volunteer/profile', label: 'Profile', end: true },
  ],
}

export default function AppLayout() {
  const navigate = useNavigate()
  const [user, setUser] = useState(getUser())
  const links = navByRole[user.role] || []

  // The profile page tells us when the name changes
  useEffect(() => {
    const refresh = () => setUser(getUser())
    window.addEventListener('remeal:user', refresh)
    return () => window.removeEventListener('remeal:user', refresh)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <span className="logo">ReMeal</span>
        <div className="side-user">
          <strong>{user.name}</strong>
          <span>{user.role.toLowerCase()}</span>
        </div>
        <nav>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
        <button type="button" className="side-link logout" onClick={handleLogout}>
          Logout
        </button>
      </aside>
      <main className="shell-main">
        <Outlet />
      </main>
    </div>
  )
}