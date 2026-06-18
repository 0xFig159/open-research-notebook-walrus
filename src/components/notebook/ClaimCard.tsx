import type { Claim, Source } from '../../lib/types'
import { X } from 'lucide-react'

type ClaimCardProps = {
  claim: Claim
  sources: Source[]
  onUpdate: (claim: Claim) => void
  onDelete: (id: string) => void
}

export default function ClaimCard({ claim, sources, onUpdate, onDelete }: ClaimCardProps) {
  function removeEvidence(sourceId: string) {
    onUpdate({
      ...claim,
      evidence: claim.evidence.filter((e) => e.sourceId !== sourceId),
    })
  }

  function addEvidence(sourceId: string) {
    if (claim.evidence.some((e) => e.sourceId === sourceId)) return
    onUpdate({
      ...claim,
      evidence: [...claim.evidence, { sourceId }],
    })
  }

  const unusedSources = sources.filter((s) => !claim.evidence.some((e) => e.sourceId === s.id))

  return (
    <div className="demo-panel space-y-3">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-[var(--sea-ink)] whitespace-pre-wrap flex-1">
          {claim.statement}
        </p>
        <button
          onClick={() => onDelete(claim.id)}
          className="shrink-0 p-1 rounded-md hover:bg-red-100 text-red-500 transition"
          title="Delete claim"
        >
          <X size={14} />
        </button>
      </div>

      {/* Evidence mapping */}
      {claim.evidence.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-[var(--palm)] uppercase tracking-wider">Evidence</p>
          {claim.evidence.map((ev) => {
            const src = sources.find((s) => s.id === ev.sourceId)
            if (!src) return null
            return (
              <div key={ev.sourceId} className="flex items-center gap-2 text-xs text-[var(--sea-ink-soft)] pl-3 border-l-2 border-[var(--lagoon)]">
                <span className="font-medium">{src.title}</span>
                {src.url && (
                  <a href={src.url} target="_blank" rel="noopener noreferrer" className="underline truncate max-w-[200px]">
                    {src.url}
                  </a>
                )}
                <button
                  onClick={() => removeEvidence(ev.sourceId)}
                  className="ml-auto text-red-400 hover:text-red-600 shrink-0"
                >
                  <X size={12} />
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Link evidence */}
      {unusedSources.length > 0 && (
        <div>
          <select
            className="demo-select text-xs"
            value=""
            onChange={(e) => {
              if (e.target.value) addEvidence(e.target.value)
              e.target.value = ''
            }}
          >
            <option value="">Link evidence from source…</option>
            {unusedSources.map((s) => (
              <option key={s.id} value={s.id}>{s.title}</option>
            ))}
          </select>
        </div>
      )}
    </div>
  )
}
