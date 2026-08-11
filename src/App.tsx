import { useEffect, useMemo, useState, type FormEvent } from 'react'
import './App.css'
import { computeInsights, formatWhen, intensityLabel } from './insights'
import { createId, loadEntries, saveEntries } from './storage'
import {
  BRISTOL_LABELS,
  type AppView,
  type BristolType,
  type SymptomEntry,
} from './types'

const BRISTOL_TYPES = [1, 2, 3, 4, 5, 6, 7] as const

const emptyForm = {
  pain: 3,
  bloating: 3,
  urgency: 2,
  bristol: null as BristolType | null,
  foods: '',
  triggers: '',
  notes: '',
}

function App() {
  const [view, setView] = useState<AppView>('home')
  const [entries, setEntries] = useState<SymptomEntry[]>([])
  const [form, setForm] = useState(emptyForm)
  const [savedFlash, setSavedFlash] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setEntries(loadEntries())
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    saveEntries(entries)
  }, [entries, ready])

  const insights = useMemo(() => computeInsights(entries), [entries])
  const todayCount = useMemo(() => {
    const start = new Date()
    start.setHours(0, 0, 0, 0)
    return entries.filter((entry) => new Date(entry.createdAt) >= start).length
  }, [entries])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next: SymptomEntry = {
      id: createId(),
      createdAt: new Date().toISOString(),
      pain: form.pain,
      bloating: form.bloating,
      urgency: form.urgency,
      bristol: form.bristol,
      foods: form.foods.trim(),
      triggers: form.triggers.trim(),
      notes: form.notes.trim(),
    }
    setEntries((prev) => [next, ...prev])
    setForm(emptyForm)
    setSavedFlash(true)
    window.setTimeout(() => setSavedFlash(false), 1800)
    setView('history')
  }

  function deleteEntry(id: string) {
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
  }

  return (
    <div className="shell">
      <div className="atmosphere" aria-hidden="true">
        <span className="orb orb-a" />
        <span className="orb orb-b" />
        <span className="wave" />
      </div>

      <header className="topbar">
        <a className="brand" href="#home" onClick={() => setView('home')}>
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">ibs.</span>
        </a>
        <nav className="nav" aria-label="Primary">
          {(
            [
              ['home', 'Home'],
              ['log', 'Log'],
              ['history', 'History'],
              ['insights', 'Insights'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={view === id ? 'nav-link is-active' : 'nav-link'}
              onClick={() => setView(id)}
            >
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="main">
        {view === 'home' && (
          <section className="hero panel reveal">
            <div className="hero-copy">
              <p className="eyebrow">Private symptom journal</p>
              <h1 className="brand-hero">ibs.</h1>
              <p className="lede">
                Track flares, meals, and patterns in one calm place — stored only on
                this device.
              </p>
              <div className="cta-row">
                <button type="button" className="btn primary" onClick={() => setView('log')}>
                  Log how you feel
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => setView(entries.length ? 'insights' : 'history')}
                >
                  {entries.length ? 'See insights' : 'View history'}
                </button>
              </div>
            </div>
            <div className="hero-visual" aria-hidden="true">
              <div className="visual-card">
                <span className="visual-label">Today</span>
                <strong>{todayCount}</strong>
                <span>entries logged</span>
              </div>
              <div className="visual-ring" />
            </div>
          </section>
        )}

        {view === 'log' && (
          <section className="panel reveal">
            <div className="section-head">
              <h2>Log an entry</h2>
              <p>Rate intensity, note meals, and capture what might have triggered it.</p>
            </div>
            <form className="log-form" onSubmit={handleSubmit}>
              <div className="slider-grid">
                {(
                  [
                    ['pain', 'Pain', form.pain],
                    ['bloating', 'Bloating', form.bloating],
                    ['urgency', 'Urgency', form.urgency],
                  ] as const
                ).map(([key, label, value]) => (
                  <label key={key} className="slider-field">
                    <span className="field-label">
                      {label}
                      <em>{intensityLabel(value)}</em>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      value={value}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          [key]: Number(event.target.value),
                        }))
                      }
                    />
                    <span className="range-value">{value}/10</span>
                  </label>
                ))}
              </div>

              <fieldset className="bristol">
                <legend>Bristol stool scale</legend>
                <div className="bristol-options">
                  {BRISTOL_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={
                        form.bristol === type ? 'bristol-chip is-selected' : 'bristol-chip'
                      }
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          bristol: prev.bristol === type ? null : type,
                        }))
                      }
                    >
                      <strong>{type}</strong>
                      <span>{BRISTOL_LABELS[type]}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="text-field">
                <span>Meals / foods</span>
                <textarea
                  rows={2}
                  placeholder="Coffee, yogurt, salad..."
                  value={form.foods}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, foods: event.target.value }))
                  }
                />
              </label>

              <label className="text-field">
                <span>Possible triggers</span>
                <textarea
                  rows={2}
                  placeholder="Stress, travel, dairy..."
                  value={form.triggers}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, triggers: event.target.value }))
                  }
                />
              </label>

              <label className="text-field">
                <span>Notes</span>
                <textarea
                  rows={3}
                  placeholder="Anything else worth remembering"
                  value={form.notes}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, notes: event.target.value }))
                  }
                />
              </label>

              <div className="form-actions">
                <button type="submit" className="btn primary">
                  Save entry
                </button>
                {savedFlash && <span className="save-flash">Saved locally</span>}
              </div>
            </form>
          </section>
        )}

        {view === 'history' && (
          <section className="panel reveal">
            <div className="section-head">
              <h2>History</h2>
              <p>
                {entries.length
                  ? `${entries.length} private ${entries.length === 1 ? 'entry' : 'entries'} on this device.`
                  : 'No entries yet — your first log will appear here.'}
              </p>
            </div>
            {entries.length === 0 ? (
              <div className="empty">
                <p>Start with a quick check-in whenever symptoms shift.</p>
                <button type="button" className="btn primary" onClick={() => setView('log')}>
                  Add first entry
                </button>
              </div>
            ) : (
              <ul className="entry-list">
                {entries.map((entry) => (
                  <li key={entry.id} className="entry">
                    <div className="entry-top">
                      <time dateTime={entry.createdAt}>{formatWhen(entry.createdAt)}</time>
                      <button
                        type="button"
                        className="linkish"
                        onClick={() => deleteEntry(entry.id)}
                      >
                        Delete
                      </button>
                    </div>
                    <div className="metrics">
                      <span>Pain {entry.pain}</span>
                      <span>Bloat {entry.bloating}</span>
                      <span>Urgency {entry.urgency}</span>
                      {entry.bristol !== null && (
                        <span>Bristol {entry.bristol}</span>
                      )}
                    </div>
                    {(entry.foods || entry.triggers || entry.notes) && (
                      <div className="entry-notes">
                        {entry.foods && <p><strong>Foods:</strong> {entry.foods}</p>}
                        {entry.triggers && (
                          <p><strong>Triggers:</strong> {entry.triggers}</p>
                        )}
                        {entry.notes && <p><strong>Notes:</strong> {entry.notes}</p>}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {view === 'insights' && (
          <section className="panel reveal">
            <div className="section-head">
              <h2>Insights</h2>
              <p>{insights.trendLabel}</p>
            </div>
            <div className="insight-grid">
              <article className="insight">
                <span>Total entries</span>
                <strong>{insights.totalEntries}</strong>
              </article>
              <article className="insight">
                <span>Last 7 days</span>
                <strong>{insights.last7Days}</strong>
              </article>
              <article className="insight">
                <span>Avg pain</span>
                <strong>
                  {insights.avgPain === null ? '—' : insights.avgPain.toFixed(1)}
                </strong>
              </article>
              <article className="insight">
                <span>Avg bloating</span>
                <strong>
                  {insights.avgBloating === null
                    ? '—'
                    : insights.avgBloating.toFixed(1)}
                </strong>
              </article>
            </div>
            <div className="common-block">
              <h3>Repeated foods & triggers</h3>
              {insights.commonFoods.length === 0 ? (
                <p className="muted">
                  Mention meals and triggers in your logs to surface repeats here.
                </p>
              ) : (
                <ul className="common-list">
                  {insights.commonFoods.map((item) => (
                    <li key={item.label}>
                      <span>{item.label}</span>
                      <strong>{item.count}×</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
      </main>

      <footer className="footer">
        <p>Data stays in your browser. Nothing is uploaded.</p>
      </footer>
    </div>
  )
}

export default App
