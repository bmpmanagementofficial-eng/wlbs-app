import { Outlet, NavLink } from 'react-router-dom'

const tabs = [
  { to: '/', label: 'Home' },
  { to: '/program', label: 'Programme' },
  { to: '/tracker', label: 'Tracker' },
  { to: '/meals', label: 'Meals' },
  { to: '/checkin', label: 'Check-in' },
  { to: '/resources', label: 'Library' },
]

export default function ClientLayout() {
  return (
    <div className="app">
      <Outlet />
      <nav className="tabbar">
        {tabs.map(t => (
          <NavLink key={t.to} to={t.to} end={t.to === '/'}
            className={({ isActive }) => isActive ? 'active' : ''}>
            {t.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
