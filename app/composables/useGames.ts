import type { Game, GameInput } from '~~/shared/types'

export function useGames() {
  const { data: games, status, error, refresh } = useFetch<Game[]>('/api/games', {
    key: 'games',
    default: () => []
  })

  const create = async (g: GameInput) => { await $fetch('/api/games', { method: 'POST', body: g }); await refresh() }
  const update = async (id: string, g: GameInput) => { await $fetch(`/api/games/${id}`, { method: 'PUT', body: g }); await refresh() }
  const remove = async (id: string) => { await $fetch(`/api/games/${id}`, { method: 'DELETE' }); await refresh() }

  return { games, status, error, refresh, create, update, remove }
}

export function useMoney() {
  const currency = useRuntimeConfig().public.currency
  const fmt = new Intl.NumberFormat(undefined, { style: 'currency', currency })
  return (n: number | null | undefined) => (n == null ? '—' : fmt.format(n))
}
