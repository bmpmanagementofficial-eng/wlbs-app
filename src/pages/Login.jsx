import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function sendLink(e) {
    e.preventDefault()
    setBusy(true); setError('')
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin }
    })
    setBusy(false)
    if (error) setError(error.message)
    else setSent(true)
  }

  return (
    <div className="app" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <p className="eyebrow">Work-Life Body System</p>
      <h1 style={{ marginBottom: 8 }}>Your programme, your pace.</h1>
      <p className="muted">No pressure, no noise — sign in and pick up where you left off.</p>
      <div className="card mt">
        {sent ? (
          <>
            <h2>Check your email</h2>
            <p className="muted">A sign-in link is on its way to {email}. Tap it on this device.</p>
          </>
        ) : (
          <form onSubmit={sendLink}>
            <label htmlFor="email">Email</label>
            <input id="email" type="email" required value={email}
              onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
            {error && <p className="muted mt" style={{ color: '#B91C1C' }}>{error}</p>}
            <button className="btn-primary mt" disabled={busy} style={{ marginTop: 16 }}>
              {busy ? 'Sending…' : 'Send sign-in link'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
