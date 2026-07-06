import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

const emptyExercise = () => ({ name: '', sets: '', reps: '', notes: '' })
const emptyDay = () => ({ day: '', exercises: [emptyExercise()] })

export default function ProgramEditor() {
  const { id } = useParams()
  const [client, setClient] = useState(null)
  const [programId, setProgramId] = useState(null)
  const [title, setTitle] = useState('12-Week Programme')
  const [weeks, setWeeks] = useState([])
  const [saved, setSaved] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase.from('profiles').select('*').eq('id', id).single()
      .then(({ data }) => setClient(data))
    supabase.from('programs').select('*').eq('client_id', id).limit(1)
      .then(({ data }) => {
        const p = data?.[0]
        if (p) {
          setProgramId(p.id)
          setTitle(p.title)
          setWeeks(p.weeks ?? [])
        }
      })
  }, [id])

  function addWeek() {
    setWeeks(w => [...w, { week: w.length + 1, days: [emptyDay()] }])
  }

  function copyLastWeek() {
    setWeeks(w => {
      if (!w.length) return w
      const last = JSON.parse(JSON.stringify(w[w.length - 1]))
      last.week = w.length + 1
      return [...w, last]
    })
  }

  function removeWeek(wi) {
    setWeeks(w => w.filter((_, i) => i !== wi).map((wk, i) => ({ ...wk, week: i + 1 })))
  }

  function update(wi, fn) {
    setWeeks(w => w.map((wk, i) => i === wi ? fn(JSON.parse(JSON.stringify(wk))) : wk))
  }

  async function save() {
    setBusy(true)
    const payload = { client_id: id, title, weeks, updated_at: new Date().toISOString() }
    if (programId) {
      await supabase.from('programs').update(payload).eq('id', programId)
    } else {
      const { data } = await supabase.from('programs').insert(payload).select().single()
      if (data) setProgramId(data.id)
    }
    setBusy(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (!client) return <div className="app wide"><p className="muted">Loading…</p></div>

  return (
    <div className="app wide">
      <div className="topbar">
        <div>
          <Link to={`/client/${id}`} className="muted">← {client.name}</Link>
          <h1>Programme editor</h1>
        </div>
        <button className="btn btn-primary" style={{ width: 'auto' }} onClick={save} disabled={busy}>
          {busy ? 'Saving…' : saved ? 'Saved ✓' : 'Save programme'}
        </button>
      </div>

      <div className="card">
        <label>Programme title</label>
        <input value={title} onChange={e => setTitle(e.target.value)} />
      </div>

      {weeks.map((wk, wi) => (
        <div className="card" key={wi}>
          <div className="row between">
            <h2>Week {wk.week}</h2>
            <button className="btn-quiet" onClick={() => removeWeek(wi)}>Remove week</button>
          </div>

          {wk.days.map((d, di) => (
            <div key={di} style={{ borderTop: '1px solid var(--grey-border)', paddingTop: 12, marginTop: 12 }}>
              <label>Day name</label>
              <input value={d.day} placeholder="Day 1 — Full body"
                onChange={e => update(wi, w => { w.days[di].day = e.target.value; return w })} />

              {d.exercises.map((ex, xi) => (
                <div className="row" key={xi} style={{ marginTop: 8, alignItems: 'flex-end' }}>
                  <div style={{ flex: 3 }}>
                    {xi === 0 && <label>Exercise</label>}
                    <input value={ex.name} placeholder="Goblet squat"
                      onChange={e => update(wi, w => { w.days[di].exercises[xi].name = e.target.value; return w })} />
                  </div>
                  <div style={{ flex: 1 }}>
                    {xi === 0 && <label>Sets</label>}
                    <input value={ex.sets} placeholder="3"
                      onChange={e => update(wi, w => { w.days[di].exercises[xi].sets = e.target.value; return w })} />
                  </div>
                  <div style={{ flex: 1 }}>
                    {xi === 0 && <label>Reps</label>}
                    <input value={ex.reps} placeholder="8-12"
                      onChange={e => update(wi, w => { w.days[di].exercises[xi].reps = e.target.value; return w })} />
                  </div>
                  <div style={{ flex: 2 }}>
                    {xi === 0 && <label>Notes</label>}
                    <input value={ex.notes} placeholder="Cue / tempo"
                      onChange={e => update(wi, w => { w.days[di].exercises[xi].notes = e.target.value; return w })} />
                  </div>
                  <button className="btn-quiet" aria-label="Remove exercise"
                    onClick={() => update(wi, w => { w.days[di].exercises.splice(xi, 1); return w })}>✕</button>
                </div>
              ))}

              <div className="row mt">
                <button onClick={() => update(wi, w => { w.days[di].exercises.push(emptyExercise()); return w })}>
                  + Exercise
                </button>
                <button className="btn-quiet" onClick={() => update(wi, w => { w.days.splice(di, 1); return w })}>
                  Remove day
                </button>
              </div>
            </div>
          ))}

          <button className="mt" onClick={() => update(wi, w => { w.days.push(emptyDay()); return w })}>
            + Day
          </button>
        </div>
      ))}

      <div className="row">
        <button onClick={addWeek}>+ Add week</button>
        {weeks.length > 0 && <button onClick={copyLastWeek}>Duplicate last week</button>}
      </div>
    </div>
  )
}
