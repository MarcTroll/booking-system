export function useInvoices() {
  function getInvoices(params?: Record<string, string>) {
    return useFetch('/api/invoices', { query: params })
  }

  function getInvoice(id: number) {
    return useFetch(`/api/invoices/${id}`)
  }

  async function updateInvoiceStatus(id: number, status: 'open' | 'paid' | 'cancelled') {
    return $fetch(`/api/invoices/${id}`, {
      method: 'PATCH',
      body: { status },
    })
  }

  return { getInvoices, getInvoice, updateInvoiceStatus }
}
