import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function Resources() {
  const [resources, setResources] = useState([])

  useEffect(() => {
    supabase.from('resources').select('*').order('category')
      .then(({ data }) => setResources(data ?? []))
  }, [])

  const categories = [...new Set(resources.map(r => r.category))]

  return (
    <>
      <p className="eyebrow">Library</p>
      <h1 style={{ marginBottom: 16 }}>Guides & resources</h1>

      {resources.length === 0 && (
        <div className="card"><p className="muted">Library is being stocked. Check back soon.</p></div>
      )}

      {categories.map(cat => (
        <div className="card" key={cat}>
          <h2>{cat}</h2>
          {resources.filter(r => r.category === cat).map(r => (
            <div key={r.id} style={{ padding: '10px 0', borderBottom: '1px solid var(--grey-border)' }}>
              <a href={r.url} target="_blank" rel="noreferrer"><strong>{r.title}</strong></a>
              {r.description && <p className="muted" style={{ fontSize: '0.82rem' }}>{r.description}</p>}
            </div>
          ))}
        </div>
      ))}
    </>
  )
}
