import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function Program() {
  const [program, setProgram] = useState(undefined)
  const [openWeek, setOpenWeek] = useState(null)

  useEffect(() => {
    supabase.from('programs').select('*').limit(1)
      .then(({ data }) => {
        const p = data?.[0] ?? null
        setProgram(p)
        if (p?.weeks?.length) setOpenWeek(p.weeks[0].week)
      })
  }, [])

  if (program === undefined) return <p className="muted">Loading…</p>
  if (!program || !program.weeks?.length) return (
    <>
      <h1>Programme</h1>
      <div className="card mt"><p className="muted">Your programme is being built. Mo will let you know when it's live.</p></div>
    </>
  )

  return (
    <>
      <p className="eyebrow">Programme</p>
      <h1 style={{ marginBottom: 16 }}>{program.title}</h1>

      <div className="row" style={{ flexWrap: 'wrap', marginBottom: 16 }}>
        {program.weeks.map(w => (
          <button key={w.week}
            className={openWeek === w.week ? 'badge indigo' : 'badge'}
            style={{ cursor: 'pointer' }}
            onClick={() => setOpenWeek(w.week)}>
            Week {w.week}
          </button>
        ))}
      </div>

      {program.weeks.filter(w => w.week === openWeek).map(w => (
        <div key={w.week}>
          {w.days.map((d, di) => (
            <div className="card" key={di}>
              <h2>{d.day}</h2>
              <table>
                <thead>
                  <tr><th>Exercise</th><th>Sets</th><th>Reps</th></tr>
                </thead>
                <tbody>
                  {d.exercises.map((ex, xi) => (
                    <tr key={xi}>
                      <td>
                        {ex.name}
                        {ex.notes && <div className="muted" style={{ fontSize: '0.78rem' }}>{ex.notes}</div>}
                      </td>
                      <td>{ex.sets}</td>
                      <td>{ex.reps}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      ))}
    </>
  )
}
