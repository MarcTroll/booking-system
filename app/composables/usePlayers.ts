export function usePlayers() {
  async function searchPlayers(query: string) {
    if (!query || query.length < 2) return []
    return $fetch('/api/players', { query: { q: query, limit: 10 } })
  }

  async function triggerSync() {
    return $fetch('/api/players/sync', { method: 'POST' })
  }

  return { searchPlayers, triggerSync }
}
