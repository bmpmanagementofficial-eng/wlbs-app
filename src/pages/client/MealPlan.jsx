import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function MealPlan() {
  const [plan, setPlan] = useState(undefined)

  useEffect(() => {
    supabase.from('meal_plans').select('*').limit(1)
      .then(({ data }) => setPlan(data?.[0] ?? null))
  }, [])

  if (plan === undefined) return <p className="muted">Loading…</p>
  if (!plan) return (
    <>
      <h1>Nutrition</h1>
      <div className="card mt"><p className="muted">Your meal plan is being built around your goal and your life. Coming soon.</p></div>
    </>
  )

  const macros = [
    { label: 'Calories', value: plan.calories },
    { label: 'Protein (g)', value: plan.protein },
    { label: 'Carbs (g)', value: plan.carbs },
    { label: 'Fat (g)', value: plan.fat },
  ]

  return (
    <>
      <p className="eyebrow">Nutrition</p>
      <h1 style={{ marginBottom: 16 }}>Daily targets</h1>

      <div className="card">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {macros.map(m => (
            <div key={m.label}>
              <div className="stat">{m.value ?? '—'}</div>
              <div className="stat-label">{m.label}</div>
            </div>
          ))}
        </div>
      </div>

      {plan.meals?.length > 0 && (
        <div className="card">
          <h2>Meal structure</h2>
          {plan.meals.map((m, i) => (
            <div key={i}>
              <h3 style={{ marginTop: i ? 14 : 0 }}>{m.name}</h3>
              <p className="muted">{m.items}</p>
            </div>
          ))}
        </div>
      )}

      {plan.shopping_list?.length > 0 && (
        <div className="card">
          <h2>Shopping list</h2>
          <table>
            <tbody>
              {plan.shopping_list.map((item, i) => (
                <tr key={i}><td>{item}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
