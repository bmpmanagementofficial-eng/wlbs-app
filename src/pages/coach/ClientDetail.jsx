import { useEffect, useState, useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function ClientDetail() {
  const { id } = useParams()
  const [client, setClient] = useState(null)
  const [checkIns, setCheckIns] = useState([])
  const [logs, setLogs] = useState([])
  const [photoUrls, setPhotoUrls] = useState({}) // path -> signed url

  const load = useCallback(async () => {
    const [{ data: c }, { data: ci }, { data: wl }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', id).single(),
      supabase.from('check_ins').select('*').eq('client_id', id).order('created_at', { ascending: false }),
      supabase.from('workout_logs').select('*').eq('client_id', id).order('created_at', { ascending: false }).limit(20),
    ])
    setClient(c)
    setCheckIns(ci ?? [])
    setLogs(wl ?? [])

    const paths = (ci ?? []).flatMap(x => x.photo_paths ?? [])
    if (paths.length) {
      const { data: signed } = await supabase.storage.from('checkin-photos').createSignedUrls(paths, 3600)
      const map = {}
      signed?.forEach(s => { if (s.signedUrl) map[s.path] = s.signedUrl })
      setPhotoUrls(map)
    }
  }, [id])

  useEffect(() => { load() }, [load])

  async function markReviewed(checkInId) {
    await supabase.from('check_ins').update({ reviewed: true }).eq('id', checkInId)
    load()
  }

  async function setStartDate(e) {
    await supabase.from('profiles').update({ start_date: e.target.value }).eq('id', id)
    load()
  }

  async function toggleStatus() {
    await supabase.from('profiles')
      .update({ status: client.status === 'active' ? 'paused' : 'active' }).eq('id', id)
    load()
  }

  if (!client) return <div className="app wide"><p className="muted">Loading…</p></div>

  return (
    <div className="app wide">
      <div className="topbar">
        <div>
          <Link to="/" className="muted">← All clients</Link>
          <h1>{client.name}</h1>
        </div>
        <Link to={`/client/${id}/program`} className="btn">Edit programme</Link>
      </div>

      <div className="card">
        <h2>Setup</h2>
        <div className="row" style={{ alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label>Start date</label>
            <input type="date" value={client.start_date ?? ''} onChange={setStartDate} />
          </div>
          <button onClick={toggleStatus}>{client.status === 'active' ? 'Pause client' : 'Reactivate'}</button>
        </div>
      </div>

      <div className="card">
        <h2>Check-ins</h2>
        {checkIns.length === 0 && <p className="muted">No check-ins yet.</p>}
        {checkIns.map(ci => (
          <div key={ci.id} style={{ borderBottom: '1px solid var(--grey-border)', padding: '14px 0' }}>
            <div className="row between">
              <strong>{new Date(ci.created_at).toLocaleDateString('en-IE', { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
              {ci.reviewed
                ? <span className="badge indigo">Reviewed</span>
                : <button className="btn" onClick={() => markReviewed(ci.id)}>Mark reviewed</button>}
            </div>
            <p className="mt"><strong>Weight:</strong> {ci.weight ?? '—'} kg · <strong>Energy:</strong> {ci.energy ?? '—'}/5</p>
            {ci.training_notes && <p className="muted mt"><strong>Training:</strong> {ci.training_notes}</p>}
            {ci.nutrition_notes && <p className="muted"><strong>Nutrition:</strong> {ci.nutrition_notes}</p>}
            {ci.anything_else && <p className="muted"><strong>Other:</strong> {ci.anything_else}</p>}
            {(ci.photo_paths ?? []).length > 0 && (
              <div className="row mt" style={{ flexWrap: 'wrap' }}>
                {ci.photo_paths.map(p => photoUrls[p] && (
                  <a key={p} href={photoUrls[p]} target="_blank" rel="noreferrer">
                    <img src={photoUrls[p]} alt="Progress" style={{ width: 90, height: 90, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--grey-border)' }} />
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <h2>Recent workout logs</h2>
        {logs.length === 0 ? <p className="muted">Nothing logged yet.</p> : (
          <table>
            <thead><tr><th>Date</th><th>Exercise</th><th>kg</th><th>S×R</th><th>Notes</th></tr></thead>
            <tbody>
              {logs.map(l => (
                <tr key={l.id}>
                  <td className="muted">{new Date(l.logged_on).toLocaleDateString('en-IE', { day: 'numeric', month: 'short' })}</td>
                  <td>{l.exercise}</td>
                  <td>{l.weight ?? '—'}</td>
                  <td>{l.sets && l.reps ? `${l.sets}×${l.reps}` : '—'}</td>
                  <td className="muted">{l.notes ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
