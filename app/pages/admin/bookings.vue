<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const statusFilter = ref('')
const dateFrom = ref('')
const dateTo = ref('')

const queryParams = computed(() => {
  const params: Record<string, string> = { limit: '50' }
  if (statusFilter.value) params.status = statusFilter.value
  if (dateFrom.value) params.from = dateFrom.value
  if (dateTo.value) params.to = dateTo.value
  return params
})

const { data: bookings, status } = useFetch('/api/bookings', {
  query: queryParams,
  watch: [queryParams],
})

const columns = [
  { key: 'date', label: 'Datum' },
  { key: 'time', label: 'Zeit' },
  { key: 'court', label: 'Platz' },
  { key: 'bookedBy', label: 'Gebucht von' },
  { key: 'players', label: 'Spieler' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: '' },
]
</script>

<template>
  <div class="space-y-4">
    <h1 class="text-2xl font-bold">Alle Buchungen</h1>

    <!-- Filters -->
    <div class="flex flex-wrap gap-3">
      <USelect
        v-model="statusFilter"
        :items="[
          { value: '', label: 'Alle Status' },
          { value: 'confirmed', label: 'Bestätigt' },
          { value: 'cancelled', label: 'Storniert' },
        ]"
        value-key="value"
        placeholder="Status"
        size="sm"
      />
      <UInput v-model="dateFrom" type="date" placeholder="Von" size="sm" />
      <UInput v-model="dateTo" type="date" placeholder="Bis" size="sm" />
    </div>

    <UCard>
      <div v-if="status === 'pending'" class="flex justify-center py-8">
        <UIcon name="i-lucide-loader-2" class="w-6 h-6 animate-spin" />
      </div>

      <div v-else-if="bookings && bookings.length > 0" class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-800">
              <th v-for="col in columns" :key="col.key" class="text-left py-2 px-3 font-medium text-gray-500">
                {{ col.label }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="booking in bookings"
              :key="booking.id"
              class="border-b border-gray-100 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-900/50"
            >
              <td class="py-2 px-3">{{ formatDateDE(booking.date) }}</td>
              <td class="py-2 px-3">{{ booking.startTime.slice(0, 5) }}&ndash;{{ booking.endTime.slice(0, 5) }}</td>
              <td class="py-2 px-3">{{ booking.court?.name || '-' }}</td>
              <td class="py-2 px-3">{{ booking.bookedBy?.displayName }}</td>
              <td class="py-2 px-3">
                <span v-for="(p, i) in booking.players" :key="i">
                  {{ p.isGuest ? p.guestName : `${p.profile?.firstName} ${p.profile?.lastName}` }}{{ i < booking.players.length - 1 ? ', ' : '' }}
                </span>
              </td>
              <td class="py-2 px-3"><BookingStatusBadge :status="booking.status" /></td>
              <td class="py-2 px-3">
                <UButton :to="`/bookings/${booking.id}`" variant="ghost" icon="i-lucide-eye" size="xs" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-else class="text-center py-8 text-gray-400">
        Keine Buchungen gefunden
      </div>
    </UCard>
  </div>
</template>
