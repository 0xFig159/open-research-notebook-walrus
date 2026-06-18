const WALRUS_PUBLISHER = 'https://publisher.testnet.walrus.network/v1/blobs'
const WALRUS_AGGREGATOR = 'https://aggregator.testnet.walrus.network/v1'

export interface WalrusPublishResult {
  blobId: string
  status: string
  endEpoch: number
  /** base64-encoded blob object ID on Sui (for on-chain verification) */
  blobObjectId?: string
}

export interface WalrusVerifyResult {
  exists: boolean
  blobId: string
  data?: unknown
}

function encodeBlob(data: unknown): Uint8Array {
  const json = JSON.stringify(data, null, 2)
  return new TextEncoder().encode(json)
}

/**
 * Publish a notebook manifest to Walrus.
 * Stores as a printable JSON blob so anyone can read and verify.
 */
export async function publishBlob(
  data: unknown,
  epochs = 10,
): Promise<WalrusPublishResult> {
  const bytes = encodeBlob(data)

  const res = await fetch(WALRUS_PUBLISHER, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: bytes,
  })

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Walrus publish failed (${res.status}): ${text}`)
  }

  const result: WalrusPublishResult = await res.json()

  // The Walrus response shape varies — normalize to blobId
  if (!result.blobId && (result as unknown as { newCreatedObjects?: Array<unknown> })['newCreatedObjects']) {
    // Sui-object based response
    const obj = (result as unknown as {
      newCreatedObjects: Array<{ blobId: string }>
    }).newCreatedObjects[0]
    result.blobId = obj?.blobId ?? ''
  }

  return result
}

/**
 * Read a blob from Walrus by its blob ID.
 */
export async function readBlob<T = unknown>(
  blobId: string,
): Promise<T | null> {
  const res = await fetch(`${WALRUS_AGGREGATOR}/blobs/${blobId}`, {
    method: 'GET',
  })

  if (!res.ok) return null

  const text = await res.text()
  try {
    return JSON.parse(text) as T
  } catch {
    return text as unknown as T
  }
}

/**
 * Verify that a blob exists on Walrus and return its content.
 */
export async function verifyBlob(
  blobId: string,
): Promise<WalrusVerifyResult> {
  try {
    const data = await readBlob(blobId)
    return { exists: data !== null, blobId, data }
  } catch {
    return { exists: false, blobId }
  }
}
