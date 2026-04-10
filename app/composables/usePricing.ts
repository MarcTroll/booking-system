export function usePricing() {
  const pricing = useFetch('/api/pricing')

  async function createPricing(data: any) {
    const result = await $fetch('/api/pricing', { method: 'POST', body: data })
    pricing.refresh()
    return result
  }

  async function updatePricing(id: number, data: any) {
    const result = await $fetch(`/api/pricing/${id}`, { method: 'PATCH', body: data })
    pricing.refresh()
    return result
  }

  async function deletePricing(id: number) {
    const result = await $fetch(`/api/pricing/${id}`, { method: 'DELETE' })
    pricing.refresh()
    return result
  }

  return { ...pricing, createPricing, updatePricing, deletePricing }
}
