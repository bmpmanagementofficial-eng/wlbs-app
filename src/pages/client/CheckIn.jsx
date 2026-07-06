import { useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function CheckIn() {
  const [form, setForm] = useState({ weight: '', training_notes: '', nutrition_notes: '', energy: '3', anything_else: '' })
  const [files, setFiles] = useState([])
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const { data: { user } } = await supabase.auth.getUser()
      const photoPaths = []
      for (const file of files) {
        const path = `${user.id}/${Date.now()}-${file.name}`
        const { error: upErr } = await supabase.storage.from('checkin-photos').upload(path, file)
        if (upErr) throw upErr
        photoPaths.push(path)
      }
      const { error: insErr } = await supabase.from('check_ins').insert({
        client_id: user.id,
        weight: form.weight || null,
        training_notes: form.training_notes || null,
        nutrition_notes: form.nutrition_notes || null,
        energy: Number(form.energy),
        anything_else: form.anything_else || null,
        photo_paths: photoPaths,
      })
      if (insErr) throw insErr
      setDone(true)
    } catch (err) {
      setError(err.message)
    }
    setBusy(false)
  }

  if (done) return (
    <>
      <p className="eyebrow">Check-in</p>
      <h1>Submitted.</h1>
      <div className="card mt">
        <p className="muted">Mo will review it and come back to you on WhatsApp. Good week or rough week — showing up to the check-in is the win.</p>
      </div>
    </>
  )

  return (
    <>
      <p className="eyebrow">Check-in</p>
      <h1 style={{ marginBottom: 4 }}>Weekly check-in</h1>
      <p className="muted" style={{ marginBottom: 16 }}>Honest beats impressive. Takes 3 minutes.</p>

      <div className="card">
        <form onSubmit={submit}>
          <label>Weight (kg)</label>
          <input type="number" step="0.1" value={form.weight} onChange={set('weight')} />

          <label>How did training go?</label>
          <textarea value={form.training_notes} onChange={set('training_notes')} placeholder="Sessions done, what felt good, what didn't" />

          <label>How did nutrition go?</label>
          <textarea value={form.nutrition_notes} onChange={set('nutrition_notes')} placeholder="Roughly on target? Meals out? Anything hard?" />

          <label>Energy this week</label>
          <select value={form.energy} onChange={set('energy')}>
            <option value="1">1 — running on fumes</option>
            <option value="2">2 — low</option>
            <option value="3">3 — okay</option>
            <option value="4">4 — good</option>
            <option value="5">5 — great</option>
          </select>

          <label>Anything else worth noting?</label>
          <textarea value={form.anything_else} onChange={set('anything_else')} placeholder="Sleep, stress, travel, wins" />

          <label>Progress photos (optional)</label>
          <input type="file" accept="image/*" multiple onChange={e => setFiles([...e.target.files])} />

          {error && <p className="mt" style={{ color: '#B91C1C', fontSize: '0.88rem' }}>{error}</p>}
          <button className="btn-primary" disabled={busy} style={{ marginTop: 20 }}>
            {busy ? 'Submitting…' : 'Submit check-in'}
          </button>
        </form>
      </div>
    </>
  )
}
