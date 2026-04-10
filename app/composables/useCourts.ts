export function useCourts() {
  const courts = useFetch('/api/courts')

  async function createCourt(data: any) {
    const result = await $fetch('/api/courts', { method: 'POST', body: data })
    courts.refresh()
    return result
  }

  async function updateCourt(id: number, data: any) {
    const result = await $fetch(`/api/courts/${id}`, { method: 'PATCH', body: data })
    courts.refresh()
    return result
  }

  async function deleteCourt(id: number) {
    const result = await $fetch(`/api/courts/${id}`, { method: 'DELETE' })
    courts.refresh()
    return result
  }

  return { ...courts, createCourt, updateCourt, deleteCourt }
}
