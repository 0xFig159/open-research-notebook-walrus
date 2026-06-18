import { useState } from 'react'
import type { Source } from '../../lib/types'
import { generateId } from '../../lib/store'

type SourceFormProps = {
  onAdd: (source: Source) => void
}

const SOURCE_TYPES = [
  { value: 'link', label: 'Link' },
  { value: 'pdf', label: 'PDF' },
  { value: 'csv', label: 'CSV' },
  { value: 'screenshot', label: 'Screenshot' },
  { value: 'onchain', label: 'On-Chain Object' },
  { value: 'transaction', label: 'Transaction Digest' },
] as const

export default function SourceForm({ onAdd }: SourceFormProps) {
  const [show, setShow] = useState(false)
  const [type, setType] = useState<Source['type']>('link')
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [description, setDescription] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    onAdd({
      id: generateId(),
      type,
      title: title.trim(),
      url: url.trim() || undefined,
      description: description.trim() || undefined,
      addedAt: new Date().toISOString(),
    })
    setTitle('')
    setUrl('')
    setDescription('')
    setShow(false)
  }

  if (!show) {
    return (
      <button onClick={() => setShow(true)} className="demo-button text-sm">
        + Add Source
      </button>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="demo-panel space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="demo-section-title">New Source</h3>
        <button type="button" onClick={() => setShow(false)} className="demo-button demo-button-secondary text-xs px-3 py-1">
          Cancel
        </button>
      </div>

      <div>
        <label className="text-xs font-semibold text-[var(--sea-ink-soft)] block mb-1">Type</label>
        <select
          value={type}
          onChange={(e) => setType(e.target.value as Source['type'])}
          className="demo-select"
        >
          {SOURCE_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="text-xs font-semibold text-[var(--sea-ink-soft)] block mb-1">Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="demo-input"
          placeholder="Source title"
          required
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-[var(--sea-ink-soft)] block mb-1">URL / Digest</label>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="demo-input"
          placeholder="https://… or 0x…"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-[var(--sea-ink-soft)] block mb-1">Notes</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="demo-textarea"
          placeholder="Optional notes about this source"
          rows={2}
        />
      </div>

      <button type="submit" className="demo-button">Add Source</button>
    </form>
  )
}
