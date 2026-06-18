import { createFileRoute, Link } from '@tanstack/react-router'
import { BookOpen, Upload, ShieldCheck, FileText } from 'lucide-react'

export const Route = createFileRoute('/about')({
  component: About,
})

function About() {
  return (
    <main className="page-wrap px-4 py-12 space-y-6">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">About</p>
        <h1 className="display-title mb-3 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          Open Research Notebook
        </h1>
        <p className="m-0 max-w-3xl text-sm leading-7 text-[var(--sea-ink-soft)]">
          Research often presents conclusions without verifiable evidence. Open Research Notebook
          turns the research process itself into a saveable, reviewable, citable data asset —
          permanently stored on <strong>Walrus</strong>.
        </p>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="demo-panel space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen size={18} className="text-[var(--lagoon-deep)]" />
            <h2 className="demo-section-title">Research Notebooks</h2>
          </div>
          <p className="text-sm text-[var(--sea-ink-soft)] leading-6">
            Create structured research notebooks with sources, claims, and evidence
            mapping. Each claim is explicitly linked to the sources that support it.
          </p>
        </section>

        <section className="demo-panel space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck size={18} className="text-[var(--lagoon-deep)]" />
            <h2 className="demo-section-title">Claim-Level Evidence</h2>
          </div>
          <p className="text-sm text-[var(--sea-ink-soft)] leading-6">
            Every claim can reference one or more sources. Readers can verify each
            conclusion by tracing back to the original research materials.
          </p>
        </section>

        <section className="demo-panel space-y-3">
          <div className="flex items-center gap-2">
            <Upload size={18} className="text-[var(--lagoon-deep)]" />
            <h2 className="demo-section-title">Walrus Storage</h2>
          </div>
          <p className="text-sm text-[var(--sea-ink-soft)] leading-6">
            Notebook manifests are published to Walrus as permanent, verifiable
            blobs. Anyone can verify the integrity of a notebook by checking its
            Walrus blob ID.
          </p>
        </section>

        <section className="demo-panel space-y-3">
          <div className="flex items-center gap-2">
            <FileText size={18} className="text-[var(--lagoon-deep)]" />
            <h2 className="demo-section-title">Reproducible Research</h2>
          </div>
          <p className="text-sm text-[var(--sea-ink-soft)] leading-6">
            Designed for crypto research authors, DAO research groups, and
            analysts who need public evidence chains for their work.
          </p>
        </section>
      </div>

      <section className="demo-panel">
        <h2 className="demo-section-title mb-2">How It Works</h2>
        <ol className="m-0 space-y-2 pl-5 text-sm text-[var(--sea-ink-soft)] list-decimal">
          <li>Create a research notebook for your topic.</li>
          <li>Add sources — links, PDFs, CSV data, on-chain objects, transaction digests.</li>
          <li>Write claims and link each one to the supporting evidence.</li>
          <li>Publish the notebook manifest as a permanent Walrus blob.</li>
          <li>Share the public read-only page for anyone to verify claim → evidence mapping.</li>
        </ol>
      </section>

      <div className="text-center">
        <Link to="/" className="demo-button inline-flex">
          <BookOpen size={16} /> Get Started
        </Link>
      </div>
    </main>
  )
}
