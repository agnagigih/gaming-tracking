export const STATUSES = ['Owned', 'Wishlist', 'Playing', 'Completed'] as const
export type Status = (typeof STATUSES)[number]

export interface GameInput {
  title: string
  platform: string
  status: Status
  price: number // purchase price
  hours: number // playtime
  purchaseDate: string // ISO date
  notes: string
}

export interface Game extends GameInput {
  id: string
  addedAt: string // ISO
}

export const costPerHour = (g: Pick<Game, 'price' | 'hours'>) =>
  g.hours > 0 ? g.price / g.hours : null

export function summarize(games: Game[]) {
  const owned = games.filter(g => g.status !== 'Wishlist')
  const played = owned.filter(g => g.hours > 0)
  const spent = owned.reduce((s, g) => s + g.price, 0)
  const hours = owned.reduce((s, g) => s + g.hours, 0)
  const playedSpend = played.reduce((s, g) => s + g.price, 0)
  const count = (st: Status) => games.filter(g => g.status === st).length
  return {
    ownedCount: owned.length,
    backlogCount: count('Owned'),
    wishlistCount: count('Wishlist'),
    playingCount: count('Playing'),
    completedCount: count('Completed'),
    spent,
    hours,
    // Only games you've actually played, so unplayed purchases don't inflate it
    avgCostPerHour: hours > 0 ? playedSpend / hours : null,
    // completed / everything you own (backlog + playing + completed)
    completionRate: owned.length ? count('Completed') / owned.length : 0
  }
}
