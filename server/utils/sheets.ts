import { JWT } from 'google-auth-library'
import { STATUSES, type Game, type GameInput, type Status } from '~~/shared/types'

// Sheet tab must be named "Games" with this header row in A1:I1
const TAB = 'Games'
export const HEADERS = ['id', 'title', 'platform', 'status', 'price', 'hours', 'purchaseDate', 'addedAt', 'notes']
const LAST_COL = 'I'

let client: JWT | undefined

async function api<T>(path: string, opts: { method?: 'GET' | 'POST' | 'PUT'; query?: Record<string, string>; body?: unknown } = {}) {
  const cfg = useRuntimeConfig()
  client ??= new JWT({
    email: cfg.googleServiceAccountEmail,
    key: cfg.googlePrivateKey.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
  })
  const { token } = await client.getAccessToken()
  return $fetch<T>(`https://sheets.googleapis.com/v4/spreadsheets/${cfg.googleSheetId}${path}`, {
    method: opts.method ?? 'GET',
    query: opts.query,
    body: opts.body as Record<string, unknown>,
    headers: { Authorization: `Bearer ${token}` }
  })
}

const range = (r: string) => `/values/${encodeURIComponent(`${TAB}!${r}`)}`
const RAW = { valueInputOption: 'RAW' }

const toRow = (g: Game) =>
  [g.id, g.title, g.platform, g.status, g.price, g.hours, g.purchaseDate, g.addedAt, g.notes]

const fromRow = (r: unknown[]): Game => {
  const statusStr = String(r[3] ?? '') as Status
  return {
    id: String(r[0] ?? ''),
    title: String(r[1] ?? ''),
    platform: String(r[2] ?? ''),
    status: STATUSES.includes(statusStr) ? statusStr : 'Owned',
    price: Number(r[4]) || 0,
    hours: Number(r[5]) || 0,
    purchaseDate: String(r[6] ?? ''),
    addedAt: String(r[7] ?? ''),
    notes: String(r[8] ?? '')
  }
}

export async function listGames(): Promise<Game[]> {
  const res = await api<{ values?: unknown[][] }>(range(`A2:${LAST_COL}`), { query: { valueRenderOption: 'UNFORMATTED_VALUE' } })
  return (res.values ?? []).filter(r => r[0]).map(fromRow)
}

export async function addGame(input: GameInput): Promise<Game> {
  const game: Game = {
    ...input,
    id: crypto.randomUUID(),
    addedAt: new Date().toISOString()
  }
  await api(`${range(`A:${LAST_COL}`)}:append`, {
    method: 'POST',
    query: { ...RAW, insertDataOption: 'INSERT_ROWS' },
    body: { values: [toRow(game)] }
  })
  return game
}

// 1-based sheet row for an id (header is row 1)
async function rowOf(id: string) {
  const res = await api<{ values?: string[][] }>(range('A:A'))
  const i = (res.values ?? []).findIndex((r, n) => n > 0 && r[0] === id)
  if (i < 0) throw createError({ statusCode: 404, statusMessage: 'Game not found' })
  return i + 1
}

export async function updateGame(id: string, input: GameInput): Promise<Game> {
  const row = await rowOf(id)
  const old = await api<{ values?: unknown[][] }>(range(`A${row}:${LAST_COL}${row}`), { query: { valueRenderOption: 'UNFORMATTED_VALUE' } })
  const prev = fromRow(old.values?.[0] ?? [id])
  const game: Game = {
    ...input,
    id,
    addedAt: prev.addedAt
  }
  await api(range(`A${row}:${LAST_COL}${row}`), { method: 'PUT', query: RAW, body: { values: [toRow(game)] } })
  return game
}

export async function deleteGame(id: string) {
  const row = await rowOf(id)
  const meta = await api<{ sheets: { properties: { sheetId: number; title: string } }[] }>('', {
    query: { fields: 'sheets.properties(sheetId,title)' }
  })
  const sheetId = meta.sheets.find(s => s.properties.title === TAB)?.properties.sheetId
  if (sheetId == null) throw createError({ statusCode: 500, statusMessage: `Tab "${TAB}" not found` })
  await api(':batchUpdate', {
    method: 'POST',
    body: { requests: [{ deleteDimension: { range: { sheetId, dimension: 'ROWS', startIndex: row - 1, endIndex: row } } }] }
  })
}

export function parseInput(body: any): GameInput {
  const bad = (m: string) => createError({ statusCode: 400, statusMessage: m })
  const title = String(body?.title ?? '').trim()
  if (!title) throw bad('title is required')
  if (!STATUSES.includes(body?.status)) throw bad(`status must be one of ${STATUSES.join(', ')}`)
  const price = Number(body?.price ?? 0)
  const hours = Number(body?.hours ?? 0)
  if (!Number.isFinite(price) || price < 0) throw bad('price must be >= 0')
  if (!Number.isFinite(hours) || hours < 0) throw bad('hours must be >= 0')
  const purchaseDate = String(body?.purchaseDate ?? new Date().toISOString().split('T')[0])
  if (!purchaseDate.match(/^\d{4}-\d{2}-\d{2}$/)) throw bad('purchaseDate must be YYYY-MM-DD format')
  return { title, platform: String(body?.platform ?? '').trim(), status: body.status, price, hours, purchaseDate, notes: String(body?.notes ?? '') }
}
