export function useAccessories() {
  const accessories = useFetch('/api/accessories')

  async function createAccessory(data: any) {
    const result = await $fetch('/api/accessories', { method: 'POST', body: data })
    accessories.refresh()
    return result
  }

  async function updateAccessory(id: number, data: any) {
    const result = await $fetch(`/api/accessories/${id}`, { method: 'PATCH', body: data })
    accessories.refresh()
    return result
  }

  async function deleteAccessory(id: number) {
    const result = await $fetch(`/api/accessories/${id}`, { method: 'DELETE' })
    accessories.refresh()
    return result
  }

  function checkAvailability(date: string, startTime: string, endTime: string) {
    return useFetch('/api/accessories/availability', {
      query: { date, startTime, endTime },
    })
  }

  return { ...accessories, createAccessory, updateAccessory, deleteAccessory, checkAvailability }
}
