import { useState } from 'react'
import type { Notebook } from '../../lib/types'
import { publishBlob } from '../../lib/walrus'
import { updateNotebook } from '../../lib/store'
import { Check, Upload, ExternalLink } from 'lucide-react'

type WalrusPublishProps = {
  notebook: Notebook
  onPublished: () => void
}

export default function WalrusPublish({ notebook, onPublished }: WalrusPublishProps) {
  const [publishing, setPublishing] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ blobId: string; url: string } | null>(null)

  async function handlePublish() {
    setPublishing(true)
    setError('')
    try {
      const manifest = {
        type: 'open-research-notebook/manifest@v1',
        notebook: {
          id: notebook.id,
          title: notebook.title,
          topic: notebook.topic,
          description: notebook.description,
          createdAt: notebook.createdAt,
          updatedAt: notebook.updatedAt,
        },
        sources: notebook.sources.map((s) => ({
          id: s.id,
          type: s.type,
          title: s.title,
          url: s.url,
          description: s.description,
        })),
        claims: notebook.claims.map((c) => ({
          statement: c.statement,
          evidence: c.evidence.map((e) => ({
            sourceId: e.sourceId,
            excerpt: e.excerpt,
            notes: e.notes,
          })),
        })),
      }

      const pub = await publishBlob(manifest)
      const blobId = pub.blobId
      const walrusUrl = `https://aggregator.testnet.walrus.network/v1/blobs/${blobId}`

      updateNotebook(notebook.id, {
        walrusBlobId: blobId,
        walrusPublishedAt: new Date().toISOString(),
      })

      setResult({ blobId, url: walrusUrl })
      onPublished()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Publish failed')
    } finally {
      setPublishing(false)
    }
  }

  if (result) {
    return (
      <div className="demo-panel space-y-2 border-[var(--palm)]">
        <div className="flex items-center gap-2 text-[var(--palm)]">
          <Check size={18} />
          <span className="font-bold text-sm">Published to Walrus</span>
        </div>
        <p className="text-xs text-[var(--sea-ink-soft)] break-all font-mono">
          Blob ID: {result.blobId}
        </p>
        <a
          href={result.url}
          target="_blank"
          rel="noopener noreferrer"
          className="demo-button text-xs inline-flex items-center gap-1"
        >
          <ExternalLink size={14} /> View on Walrus Aggregator
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <button
        onClick={handlePublish}
        disabled={publishing || notebook.claims.length === 0}
        className="demo-button"
      >
        <Upload size={16} />
        {publishing ? 'Publishing…' : 'Publish Notebook to Walrus'}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {notebook.claims.length === 0 && (
        <p className="text-xs text-[var(--sea-ink-soft)]">Add at least one claim before publishing</p>
      )}
    </div>
  )
}
