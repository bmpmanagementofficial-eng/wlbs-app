import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

function weekNumber(startDate) {
  if (!startDate) return 1
  const days = Math.floor((Date.now() - new Date(startDate)) / 86400000)
  return Math.min(12, Math.max(1, Math.floor(days / 7) + 1))
}

export default function Home({ profile }) {
  const [lastCheckIn, setLastCheckIn] = useState(null)
  const week = weekNumber(profile.start_date)

  useEffect(() => {
    supabase.from('check_ins').select('created_at, weight')
      .eq('client_id', profile.id)
      .order('created_at', { ascending: false }).limit(1)
      .then(({ data }) => setLastCheckIn(data?.[0] ?? null))
  }, [profile.id])

  const checkedInThisWeek = lastCheckIn &&
    (Date.now() - new Date(lastCheckIn.created_at)) < 7 * 86400000

  return (
    <>
      <div className="topbar">
        <div>
          <p className="eyebrow">Week {week} of 12</p>
          <h1>Hey {profile.name.split(' ')[0]}</h1>
        </div>
        <button className="btn-quiet" onClick={() => supabase.auth.signOut()}>Sign out</button>
      </div>

      <div className="week-rail" aria-label={`Week ${week} of 12`}>
        {Array.from({ length: 12 }, (_, i) => (
          <span key={i} className={`seg ${i + 1 < week ? 'done' : i + 1 === week ? 'now' : ''}`} />
        ))}
      </div>
      <p className="muted" style={{ marginBottom: 20 }}>Consistency over intensity. You're on track.</p>

      <div className="card">
        <div className="row between">
          <div>
            <h2>Weekly check-in</h2>
            <p className="muted">{checkedInThisWeek ? 'Done for this week. Nice.' : 'Not submitted yet this week.'}</p>
          </div>
          {!checkedInThisWeek && <Link to="/checkin" className="btn btn-primary" style={{ width: 'auto' }}>Check in</Link>}
        </div>
      </div>

      <div className="card">
        <h2>Today</h2>
        <p className="muted">Open your programme to see this week's sessions, then log as you go.</p>
        <div className="row mt">
          <Link to="/program" className="btn">Programme</Link>
          <Link to="/tracker" className="btn">Log workout</Link>
        </div>
      </div>
    </>
  )
}
