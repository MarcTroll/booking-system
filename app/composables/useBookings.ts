export function useBookings() {
  return {
    getCalendarBookings(from: string, to: string) {
      return useFetch('/api/bookings/calendar', {
        query: { from, to },
      })
    },

    getBookings(params?: Record<string, string>) {
      return useFetch('/api/bookings', { query: params })
    },

    getBooking(id: number) {
      return useFetch(`/api/bookings/${id}`)
    },

    async createBooking(data: any) {
      return $fetch('/api/bookings', {
        method: 'POST',
        body: data,
      })
    },

    async updateBooking(id: number, data: any) {
      return $fetch(`/api/bookings/${id}`, {
        method: 'PATCH',
        body: data,
      })
    },

    async cancelBooking(id: number, scope: 'single' | 'future' = 'single') {
      return $fetch(`/api/bookings/${id}`, {
        method: 'DELETE',
        query: { scope },
      })
    },

    async checkConflicts(params: { courtId: number; date: string; startTime: string; endTime: string; excludeBookingId?: number }) {
      return $fetch('/api/bookings/conflicts', { query: params })
    },
  }
}
