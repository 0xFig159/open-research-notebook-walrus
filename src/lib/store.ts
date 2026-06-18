import type { Notebook, NotebookSummary } from './types'

const STORAGE_KEY = 'orn-notebooks'

function loadAll(): Notebook[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveAll(notebooks: Notebook[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notebooks))
}

function generateId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

export function listNotebooks(): NotebookSummary[] {
  return loadAll().map((n) => ({
    id: n.id,
    title: n.title,
    topic: n.topic,
    createdAt: n.createdAt,
    updatedAt: n.updatedAt,
    walrusBlobId: n.walrusBlobId,
    sourceCount: n.sources.length,
    claimCount: n.claims.length,
  }))
}

export function getNotebook(id: string): Notebook | undefined {
  return loadAll().find((n) => n.id === id)
}

export function createNotebook(title: string, topic: string, description: string): Notebook {
  const now = new Date().toISOString()
  const notebook: Notebook = {
    id: generateId(),
    title,
    description,
    topic,
    sources: [],
    claims: [],
    createdAt: now,
    updatedAt: now,
  }
  const all = loadAll()
  all.push(notebook)
  saveAll(all)
  return notebook
}

export function updateNotebook(id: string, updates: Partial<Notebook>): Notebook | undefined {
  const all = loadAll()
  const idx = all.findIndex((n) => n.id === id)
  if (idx === -1) return undefined
  all[idx] = { ...all[idx], ...updates, updatedAt: new Date().toISOString() }
  saveAll(all)
  return all[idx]
}

export function deleteNotebook(id: string): boolean {
  const all = loadAll().filter((n) => n.id !== id)
  if (all.length === loadAll().length) return false
  saveAll(all)
  return true
}

export { generateId }
