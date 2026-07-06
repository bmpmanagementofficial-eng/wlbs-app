import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

function weekNumber(startDate) {
  if (!startDate) return null
  const days = Math.floor((Date.now() - new Date(startDate)) / 86400000)
  return Math.min(12, Math.max(1, Math.floor(days / 7) + 1))
}

export default function Dashboard() {
  const [clients, setClients] = useState([])
  const [checkIns, setCheckIns] = useState([])

  useEffect(() => {
    supabase.from('profiles').select('*').eq('role', 'client')
      .then(({ data }) => setClients(data ?? []))
    supabase.from('check_ins').select('client_id, created_at, reviewed')
      .order('created_at', { ascending: false })
      .then(({ data }) => setCheckIns(data ?? []))
  }, [])

  function latestCheckIn(clientId) {
    return checkIns.find(c => c.client_id === clientId)
  }

  const pendingReviews = checkIns.filter(c => !c.reviewed).length

  return (
    <div className="app wide">
      <div className="topbar">
        <div>
          <p className="eyebrow">Coach dashboard</p>
          <h1>Clients</h1>
        </div>
        <button className="btn-quiet" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </div>

      <div className="card">
        <div className="row" style={{ gap: 40 }}>
          <div>
            <div className="stat">{clients.filter(c => c.status === 'active').length}</div>
            <div className="stat-label">Active clients</div>
          </div>
          <div>
            <div className="stat">{pendingReviews}</div>
            <div className="stat-label">Check-ins to review</div>
          </div>
        </div>
      </div>

      <div className="card">
        <table>
          <thead>
            <tr><th>Client</th><th>Week</th><th>Last check-in</th><th>Status</th></tr>
          </thead>
          <tbody>
            {clients.map(c => {
              const last = latestCheckIn(c.id)
              const overdue = !last || (Date.now() - new Date(last.created_at)) > 7 * 86400000
              return (
                <tr key={c.id}>
                  <td><Link to={`/client/${c.id}`}><strong>{c.name}</strong></Link></td>
                  <td>{weekNumber(c.start_date) ?? '—'}</td>
                  <td className="muted">{last ? new Date(last.created_at).toLocaleDateString('en-IE', { day: 'numeric', month: 'short' }) : 'None yet'}</td>
                  <td>
                    {last && !last.reviewed
                      ? <span className="badge orange">Review due</span>
                      : overdue
                        ? <span className="badge">Check-in overdue</span>
                        : <span className="badge indigo">On track</span>}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {clients.length === 0 && <p className="muted mt">No clients yet. They appear here after their first sign-in — then set their start date and build their programme.</p>}
      </div>
    </div>
  )
}
