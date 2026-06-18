import { BookOpen, Upload } from 'lucide-react'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-20 border-t border-[var(--line)] px-4 pb-14 pt-10 text-[var(--sea-ink-soft)]">
      <div className="page-wrap flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <p className="m-0 text-sm flex items-center gap-2">
          <BookOpen size={14} className="text-[var(--lagoon-deep)]" />
          &copy; {year} Open Research Notebook. Built on Walrus &amp; Sui.
        </p>
        <p className="island-kicker m-0 flex items-center gap-1">
          <Upload size={12} /> Verified on Walrus
        </p>
      </div>
    </footer>
  )
}
