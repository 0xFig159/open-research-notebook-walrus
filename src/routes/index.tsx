import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { listNotebooks, createNotebook } from '../lib/store'
import { Plus, FileText, Upload, ExternalLink } from 'lucide-react'

export const Route = createFileRoute('/')({ component: App })

function App() {
  const [notebooks, setNotebooks] = useState(listNotebooks)

  useEffect(() => {
    setNotebooks(listNotebooks())
    const onStorage = () => setNotebooks(listNotebooks())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
  const [showNew, setShowNew] = useState(false)
  const [title, setTitle] = useState('')
  const [topic, setTopic] = useState('')
  const [desc, setDesc] = useState('')

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    createNotebook(title.trim(), topic.trim(), desc.trim())
    setTitle('')
    setTopic('')
    setDesc('')
    setShowNew(false)
  }

  return (
    <main className="page-wrap px-4 pb-8 pt-14">
      {notebooks.length === 0 && !showNew ? (
        /* Empty state */
        <section className="demo-center flex-col text-center gap-6">
          <div className="island-shell rise-in relative overflow-hidden rounded-[2rem] px-8 py-12 sm:px-14 sm:py-16 max-w-lg">
            <div className="pointer-events-none absolute -left-20 -top-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(79,184,178,0.32),transparent_66%)]" />
            <p className="island-kicker mb-3">Open Research Notebook</p>
            <h1 className="display-title mb-4 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
              Reproducible Research,<br />Verifiable Evidence
            </h1>
            <p className="mb-6 text-sm text-[var(--sea-ink-soft)] max-w-sm mx-auto">
              Create research notebooks with claim-level evidence mapping and
              publish them to Walrus for permanent, verifiable storage.
            </p>
            <button onClick={() => setShowNew(true)} className="demo-button text-base px-6 py-3">
              <Plus size={18} /> Create Your First Notebook
            </button>
          </div>
        </section>
      ) : (
        <>
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="island-kicker mb-1">Open Research Notebook</p>
              <h1 className="display-title text-2xl font-bold text-[var(--sea-ink)] sm:text-3xl">
                Research Notebooks
              </h1>
            </div>
            <button onClick={() => setShowNew(true)} className="demo-button text-sm">
              <Plus size={16} /> New Notebook
            </button>
          </div>

          {/* Create form */}
          {showNew && (
            <form onSubmit={handleCreate} className="demo-panel mb-6 space-y-3">
              <div>
                <label className="text-xs font-semibold text-[var(--sea-ink-soft)] block mb-1">Title</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="demo-input" placeholder="e.g. DeepBook Predict LP Risk Analysis" required />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--sea-ink-soft)] block mb-1">Topic</label>
                <input value={topic} onChange={(e) => setTopic(e.target.value)} className="demo-input" placeholder="e.g. DeFi, DeepBook, Walrus" />
              </div>
              <div>
                <label className="text-xs font-semibold text-[var(--sea-ink-soft)] block mb-1">Description</label>
                <textarea value={desc} onChange={(e) => setDesc(e.target.value)} className="demo-textarea" placeholder="What is this research about?" rows={2} />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="demo-button text-sm">Create</button>
                <button type="button" onClick={() => setShowNew(false)} className="demo-button demo-button-secondary text-sm">Cancel</button>
              </div>
            </form>
          )}

          {/* Notebook grid */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {notebooks.map((nb) => (
              <Link
                key={nb.id}
                to="/notebooks/$id"
                params={{ id: nb.id }}
                className="demo-card block no-underline transition hover:-translate-y-1"
              >
                <div className="flex items-start gap-2 mb-2">
                  <FileText size={18} className="shrink-0 mt-0.5 text-[var(--lagoon-deep)]" />
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-[var(--sea-ink)] truncate">{nb.title}</h2>
                    {nb.topic && (
                      <span className="demo-pill text-[10px] mt-0.5">{nb.topic}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs text-[var(--sea-ink-soft)]">
                  <span>{nb.sourceCount} sources</span>
                  <span>{nb.claimCount} claims</span>
                  {nb.walrusBlobId && (
                    <span className="flex items-center gap-1 text-[var(--palm)]">
                      <Upload size={12} /> Published
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </main>
  )
}
