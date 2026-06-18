import { createFileRoute, Link } from '@tanstack/react-router'
import { useState, useEffect } from 'react'
import { getNotebook } from '../../lib/store'
import { verifyBlob } from '../../lib/walrus'
import type { Notebook } from '../../lib/types'
import { ArrowLeft, ShieldCheck, ShieldX, ExternalLink, FileText } from 'lucide-react'

export const Route = createFileRoute('/notebooks/$id/view')({
  component: NotebookView,
  notFoundComponent: () => (
    <main className="demo-page demo-center">
      <div className="text-center space-y-3">
        <h1 className="demo-title">Notebook not found</h1>
        <Link to="/" className="demo-button inline-flex">Back to Dashboard</Link>
      </div>
    </main>
  ),
})

function NotebookView() {
  const { id } = Route.useParams()
  const [notebook, setNotebook] = useState<Notebook | undefined>(getNotebook(id))
  const [verifying, setVerifying] = useState(false)
  const [verificationResult, setVerificationResult] = useState<{
    valid: boolean
    blobId?: string
  } | null>(null)

  useEffect(() => {
    setNotebook(getNotebook(id))
  }, [id])

  async function handleVerify() {
    if (!notebook?.walrusBlobId) return
    setVerifying(true)
    try {
      const result = await verifyBlob(notebook.walrusBlobId)
      setVerificationResult({ valid: result.exists, blobId: result.blobId })
    } catch {
      setVerificationResult({ valid: false })
    } finally {
      setVerifying(false)
    }
  }

  if (!notebook) return null

  // Pre-compute evidence mapping for display
  const evidenceMap = new Map<string, { sourceTitle: string; sourceUrl?: string; sourceType: string }>()
  for (const src of notebook.sources) {
    evidenceMap.set(src.id, { sourceTitle: src.title, sourceUrl: src.url, sourceType: src.type })
  }

  return (
    <main className="demo-page space-y-6">
      {/* Header */}
      <Link to="/notebooks/$id" params={{ id }} className="text-xs font-semibold text-[var(--sea-ink-soft)] no-underline hover:text-[var(--sea-ink)] flex items-center gap-1">
        <ArrowLeft size={14} /> Back to Editor
      </Link>

      <div className="demo-panel space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="island-kicker mb-1">Public Research Notebook</p>
            <h1 className="display-title text-2xl font-bold text-[var(--sea-ink)] sm:text-3xl">
              {notebook.title}
            </h1>
            {notebook.topic && (
              <span className="demo-pill mt-1">{notebook.topic}</span>
            )}
          </div>

          {/* Walrus verification badge */}
          <div className="shrink-0">
            {verificationResult === null ? (
              notebook.walrusBlobId ? (
                <button onClick={handleVerify} disabled={verifying} className="demo-button text-xs">
                  <ShieldCheck size={14} />
                  {verifying ? 'Verifying…' : 'Verify on Walrus'}
                </button>
              ) : (
                <span className="demo-pill text-[10px]">Not published</span>
              )
            ) : verificationResult.valid ? (
              <div className="flex items-center gap-2 text-[var(--palm)] text-sm font-semibold">
                <ShieldCheck size={18} />
                Verified on Walrus
              </div>
            ) : (
              <div className="flex items-center gap-2 text-red-600 text-sm font-semibold">
                <ShieldX size={18} />
                Verification Failed
              </div>
            )}
          </div>
        </div>

        {notebook.description && (
          <p className="text-sm text-[var(--sea-ink-soft)]">{notebook.description}</p>
        )}

        <div className="flex flex-wrap gap-4 text-xs text-[var(--sea-ink-soft)]">
          <span>{notebook.sources.length} sources</span>
          <span>{notebook.claims.length} claims</span>
          <span>Created {new Date(notebook.createdAt).toLocaleDateString()}</span>
          {notebook.walrusBlobId && (
            <a
              href={`https://aggregator.testnet.walrus.network/v1/blobs/${notebook.walrusBlobId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 underline"
            >
              <ExternalLink size={12} /> Walrus Blob
            </a>
          )}
        </div>
      </div>

      {/* Sources section */}
      {notebook.sources.length > 0 && (
        <section>
          <h2 className="demo-section-title mb-3">Sources</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {notebook.sources.map((src) => (
              <div key={src.id} className="demo-panel space-y-1">
                <div className="flex items-center gap-2">
                  <FileText size={14} className="text-[var(--lagoon-deep)] shrink-0" />
                  <p className="text-sm font-semibold text-[var(--sea-ink)]">{src.title}</p>
                  <span className="demo-pill text-[10px] shrink-0">{src.type}</span>
                </div>
                {src.url && (
                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="text-xs underline truncate block">
                    {src.url}
                  </a>
                )}
                {src.description && (
                  <p className="text-xs text-[var(--sea-ink-soft)]">{src.description}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Claims with evidence mapping */}
      {notebook.claims.length > 0 && (
        <section>
          <h2 className="demo-section-title mb-3">Claims & Evidence</h2>
          <div className="space-y-4">
            {notebook.claims.map((claim, idx) => (
              <div key={claim.id} className="demo-panel">
                <div className="flex items-start gap-3 mb-3">
                  <span className="demo-pill shrink-0 mt-0.5">{idx + 1}</span>
                  <p className="text-sm font-semibold text-[var(--sea-ink)] whitespace-pre-wrap">
                    {claim.statement}
                  </p>
                </div>

                {claim.evidence.length > 0 && (
                  <div className="space-y-2 ml-8">
                    <p className="text-xs font-bold text-[var(--palm)] uppercase tracking-wider">Evidence</p>
                    <div className="space-y-1.5">
                      {claim.evidence.map((ev) => {
                        const src = evidenceMap.get(ev.sourceId)
                        if (!src) return null
                        return (
                          <div key={ev.sourceId} className="flex items-center gap-2 text-xs text-[var(--sea-ink-soft)] pl-3 border-l-2 border-[var(--lagoon)]">
                            <span className="font-medium text-[var(--sea-ink)]">{src.sourceTitle}</span>
                            <span className="demo-pill text-[10px]">{src.sourceType}</span>
                            {src.sourceUrl && (
                              <a href={src.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline truncate">
                                View Source
                              </a>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {claim.evidence.length === 0 && (
                  <p className="text-xs text-[var(--sea-ink-soft)] ml-8 italic">No evidence linked</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
