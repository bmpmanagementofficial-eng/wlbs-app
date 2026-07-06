import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function Tracker() {
  const [logs, setLogs] = useState([])
  const [form, setForm] = useState({ exercise: '', weight: '', sets: '', reps: '', notes: '' })
  const [busy, setBusy] = useState(false)

  async function load() {
    const { data } = await supabase.from('workout_logs').select('*')
      .order('created_at', { ascending: false }).limit(30)
    setLogs(data ?? [])
  }
  useEffect(() => { load() }, [])

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    const { data: { user } } = await supabase.auth.getUser()
    await supabase.from('workout_logs').insert({
      client_id: user.id,
      exercise: form.exercise,
      weight: form.weight || null,
      sets: form.sets || null,
      reps: form.reps || null,
      notes: form.notes || null,
    })
    setForm({ exercise: '', weight: '', sets: '', reps: '', notes: '' })
    setBusy(false)
    load()
  }

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <>
      <p className="eyebrow">Tracker</p>
      <h1 style={{ marginBottom: 16 }}>Log a set</h1>

      <div className="card">
        <form onSubmit={save}>
          <label>Exercise</label>
          <input required value={form.exercise} onChange={set('exercise')} placeholder="Goblet squat" />
          <div className="row">
            <div style={{ flex: 1 }}>
              <label>Weight (kg)</label>
              <input type="number" step="0.5" value={form.weight} onChange={set('weight')} />
            </div>
            <div style={{ flex: 1 }}>
              <label>Sets</label>
              <input type="number" value={form.sets} onChange={set('sets')} />
            </div>
            <div style={{ flex: 1 }}>
              <label>Reps</label>
              <input type="number" value={form.reps} onChange={set('reps')} />
            </div>
          </div>
          <label>Notes</label>
          <input value={form.notes} onChange={set('notes')} placeholder="Felt strong / form cue…" />
          <button className="btn-primary" disabled={busy} style={{ marginTop: 16 }}>
            {busy ? 'Saving…' : 'Save log'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Recent</h2>
        {logs.length === 0 ? <p className="muted">Nothing logged yet. First one's the hardest.</p> : (
          <table>
            <thead><tr><th>Date</th><th>Exercise</th><th>kg</th><th>S×R</th></tr></thead>
            <tbody>
              {logs.map(l => (
                <tr key={l.id}>
                  <td className="muted">{new Date(l.logged_on).toLocaleDateString('en-IE', { day: 'numeric', month: 'short' })}</td>
                  <td>{l.exercise}</td>
                  <td>{l.weight ?? '—'}</td>
                  <td>{l.sets && l.reps ? `${l.sets}×${l.reps}` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  )
}
