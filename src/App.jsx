import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Login from './pages/Login'
import ClientLayout from './components/ClientLayout'
import Home from './pages/client/Home'
import Program from './pages/client/Program'
import Tracker from './pages/client/Tracker'
import MealPlan from './pages/client/MealPlan'
import CheckIn from './pages/client/CheckIn'
import Resources from './pages/client/Resources'
import Dashboard from './pages/coach/Dashboard'
import ClientDetail from './pages/coach/ClientDetail'
import ProgramEditor from './pages/coach/ProgramEditor'

export default function App() {
  const [session, setSession] = useState(undefined) // undefined = loading
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) { setProfile(null); return }
    supabase.from('profiles').select('*').eq('id', session.user.id).single()
      .then(({ data }) => setProfile(data))
  }, [session])

  if (session === undefined) return null
  if (!session) return <Login />
  if (!profile) return <div className="app"><p className="muted">Loading…</p></div>

  if (profile.role === 'coach') {
    return (
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/client/:id" element={<ClientDetail />} />
        <Route path="/client/:id/program" element={<ProgramEditor />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route element={<ClientLayout profile={profile} />}>
        <Route path="/" element={<Home profile={profile} />} />
        <Route path="/program" element={<Program />} />
        <Route path="/tracker" element={<Tracker />} />
        <Route path="/meals" element={<MealPlan />} />
        <Route path="/checkin" element={<CheckIn />} />
        <Route path="/resources" element={<Resources />} />
      </Route>
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
