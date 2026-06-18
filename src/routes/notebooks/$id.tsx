import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { getNotebook, updateNotebook, deleteNotebook } from '../../lib/store'
import type { Notebook, Claim } from '../../lib/types'
import SourceForm from '../../components/notebook/SourceForm'
import ClaimCard from '../../components/notebook/ClaimCard'
import WalrusPublish from '../../components/notebook/WalrusPublish'
import { generateId } from '../../lib/store'
import { ArrowLeft, Trash2, Plus } from 'lucide-react'

export const Route = createFileRoute('/notebooks/$id')({
  component: NotebookEditor,
  notFoundComponent: () => (
    <main className="demo-page demo-center">
      <div className="text-center space-y-3">
        <h1 className="demo-title">Notebook not found</h1>
        <Link to="/" className="demo-button inline-flex">Back to Dashboard</Link>
      </div>
    </main>
  ),
})

function NotebookEditor() {
  const { id } = Route.useParams()
  const navigate = useNavigate()
  const [notebook, setNotebook] = useState<Notebook | undefined>(getNotebook(id))
  const [claimText, setClaimText] = useState('')

  // Refresh on mount
  useEffect(() => {
    setNotebook(getNotebook(id))
  }, [id])

  function handleDelete() {
    if (!confirm('Delete this entire notebook? This cannot be undone.')) return
    deleteNotebook(id)
    navigate({ to: '/' })
  }

  function addSource(source: Notebook['sources'][number]) {
    const updated = updateNotebook(id, { sources: [...(notebook?.sources ?? []), source] })
    if (updated) setNotebook(updated)
  }

  function addClaim() {
    if (!claimText.trim() || !notebook) return
    const claim: Claim = {
      id: generateId(),
      statement: claimText.trim(),
      evidence: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const updated = updateNotebook(id, { claims: [...notebook.claims, claim] })
    if (updated) setNotebook(updated)
    setClaimText('')
  }

  function updateClaim(claim: Claim) {
    if (!notebook) return
    const claims = notebook.claims.map((c) => (c.id === claim.id ? claim : c))
    const updated = updateNotebook(id, { claims })
    if (updated) setNotebook(updated)
  }

  function deleteClaim(claimId: string) {
    if (!notebook) return
    const claims = notebook.claims.filter((c) => c.id !== claimId)
    const updated = updateNotebook(id, { claims })
    if (updated) setNotebook(updated)
  }

  function deleteSource(sourceId: string) {
    if (!notebook) return
    // Also remove evidence links for this source
    const sources = notebook.sources.filter((s) => s.id !== sourceId)
    const claims = notebook.claims.map((c) => ({
      ...c,
      evidence: c.evidence.filter((e) => e.sourceId !== sourceId),
    }))
    const updated = updateNotebook(id, { sources, claims })
    if (updated) setNotebook(updated)
  }

  if (!notebook) return null

  return (
    <main className="demo-page space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Link to="/" className="text-xs font-semibold text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)] flex items-center gap-1 mb-1">
            <ArrowLeft size={14} /> Back to Notebooks
          </Link>
          <h1 className="demo-title break-words">{notebook.title}</h1>
          {notebook.topic && (
            <span className="demo-pill mt-1">{notebook.topic}</span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <WalrusPublish
            notebook={notebook}
            onPublished={() => setNotebook(getNotebook(id))}
          />
          <button onClick={handleDelete} className="demo-button demo-button-danger text-sm">
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      {notebook.description && (
        <p className="text-sm text-[var(--sea-ink-soft)] -mt-3">{notebook.description}</p>
      )}

      {/* Walrus verification banner */}
      {notebook.walrusBlobId && (
        <div className="demo-panel border-[var(--palm)] flex items-center gap-3 text-sm">
          <span className="text-[var(--palm)] font-semibold">✓ Published to Walrus</span>
          <code className="text-[10px] break-all flex-1">{notebook.walrusBlobId}</code>
          <a
            href={`/notebooks/${id}/view`}
            className="demo-button text-xs shrink-0"
          >
            View Public Page
          </a>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Sources */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="demo-section-title flex items-center gap-1.5">
              Sources ({notebook.sources.length})
            </h2>
          </div>

          {notebook.sources.length > 0 && (
            <div className="space-y-2">
              {notebook.sources.map((src) => (
                <div key={src.id} className="demo-list-item flex items-start gap-2 group">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[var(--sea-ink)] truncate">{src.title}</p>
                    <div className="flex items-center gap-2 text-[11px] text-[var(--sea-ink-soft)]">
                      <span className="demo-pill">{src.type}</span>
                      {src.url && (
                        <a href={src.url} target="_blank" rel="noopener noreferrer" className="truncate underline max-w-[200px]">{src.url}</a>
                      )}
                    </div>
                    {src.description && (
                      <p className="text-xs text-[var(--sea-ink-soft)] mt-0.5">{src.description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => deleteSource(src.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-red-400 hover:text-red-600 transition"
                    title="Remove source"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <SourceForm onAdd={addSource} />
        </section>

        {/* Right: Claims */}
        <section className="space-y-3">
          <h2 className="demo-section-title">
            Claims ({notebook.claims.length})
          </h2>

          {/* Add claim */}
          <div className="flex gap-2">
            <textarea
              value={claimText}
              onChange={(e) => setClaimText(e.target.value)}
              className="demo-textarea min-h-[2.5rem] text-sm flex-1"
              placeholder="Write a claim or hypothesis…"
              rows={2}
            />
            <button
              onClick={addClaim}
              disabled={!claimText.trim()}
              className="demo-button shrink-0 self-start"
            >
              <Plus size={16} />
            </button>
          </div>

          {notebook.claims.length > 0 && (
            <div className="space-y-3">
              {notebook.claims.map((claim) => (
                <ClaimCard
                  key={claim.id}
                  claim={claim}
                  sources={notebook.sources}
                  onUpdate={updateClaim}
                  onDelete={deleteClaim}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  )
}
