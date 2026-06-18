export interface Source {
  id: string
  type: 'link' | 'pdf' | 'csv' | 'screenshot' | 'onchain' | 'transaction'
  title: string
  url?: string
  description?: string
  addedAt: string
}

export interface Evidence {
  sourceId: string
  excerpt?: string
  notes?: string
}

export interface Claim {
  id: string
  statement: string
  evidence: Evidence[]
  createdAt: string
  updatedAt: string
}

export interface Notebook {
  id: string
  title: string
  description: string
  topic: string
  sources: Source[]
  claims: Claim[]
  createdAt: string
  updatedAt: string
  walrusBlobId?: string
  walrusPublishedAt?: string
}

export type NotebookSummary = Pick<
  Notebook,
  'id' | 'title' | 'topic' | 'createdAt' | 'updatedAt' | 'walrusBlobId'
> & { sourceCount: number; claimCount: number }
