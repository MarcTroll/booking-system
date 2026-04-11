<script setup lang="ts">
const props = defineProps<{
  bookingId: number | null
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'cancelled': []
}>()

const toast = useToast()
const { cancelBooking } = useBookings()

const { data: booking, status } = useFetch(() => `/api/bookings/${props.bookingId}` as const, {
  watch: [() => props.bookingId],
  immediate: !!props.bookingId,
})

const cancelling = ref(false)

async function handleCancel(scope: 'single' | 'future' = 'single') {
  if (!props.bookingId) return
  cancelling.value = true
  try {
    await cancelBooking(props.bookingId, scope)
    toast.add({ title: 'Buchung storniert', color: 'success' })
    emit('update:open', false)
    emit('cancelled')
  } catch (e: any) {
    toast.add({ title: 'Fehler', description: e.data?.message || 'Stornierung fehlgeschlagen', color: 'error' })
  } finally {
    cancelling.value = false
  }
}
</script>

<template>
  <USlideover :open="open" @update:open="$emit('update:open', $event)">
    <template #header>
      <div class="flex items-center gap-2">
        <UIcon name="i-lucide-calendar" class="w-5 h-5" />
        <span>Buchungsdetails</span>
      </div>
    </template>

    <div v-if="status === 'pending'" class="flex items-center justify-center py-12">
      <UIcon name="i-lucide-loader-2" class="w-6 h-6 animate-spin" />
    </div>

    <div v-else-if="booking" class="space-y-6 p-4">
      <div class="space-y-2">
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold">
            {{ booking.court?.name || 'Nur Zubehör' }}
          </h3>
          <BookingStatusBadge :status="booking.status" />
        </div>
        <p class="text-sm text-gray-500">
          {{ formatDateDE(booking.date) }} &middot; {{ booking.startTime.slice(0, 5) }}&ndash;{{ booking.endTime.slice(0, 5) }}
        </p>
      </div>

      <USeparator />

      <div>
        <h4 class="text-sm font-medium mb-2">Gebucht von</h4>
        <p class="text-sm">{{ booking.bookedBy?.displayName }}</p>
      </div>

      <div v-if="booking.players && booking.players.length > 0">
        <h4 class="text-sm font-medium mb-2">Spieler</h4>
        <ul class="space-y-1">
          <li v-for="player in booking.players" :key="player.id" class="flex items-center gap-2 text-sm">
            <UIcon :name="player.isGuest ? 'i-lucide-user-x' : 'i-lucide-user-check'" class="w-4 h-4" />
            <span v-if="player.isGuest">{{ player.guestName }} (Gast)</span>
            <span v-else>{{ player.profile?.firstName }} {{ player.profile?.lastName }}</span>
          </li>
        </ul>
      </div>

      <div v-if="booking.accessories && booking.accessories.length > 0">
        <h4 class="text-sm font-medium mb-2">Zubehör</h4>
        <ul class="space-y-1">
          <li v-for="acc in booking.accessories" :key="acc.id" class="flex items-center gap-2 text-sm">
            <UIcon name="i-lucide-package" class="w-4 h-4" />
            {{ acc.accessory?.name }} ({{ acc.quantity }}x)
          </li>
        </ul>
      </div>

      <div v-if="booking.notes">
        <h4 class="text-sm font-medium mb-2">Notizen</h4>
        <p class="text-sm text-gray-600 dark:text-gray-400">{{ booking.notes }}</p>
      </div>

      <div v-if="booking.invoices && booking.invoices.length > 0">
        <h4 class="text-sm font-medium mb-2">Rechnung</h4>
        <div v-for="inv in booking.invoices" :key="inv.id" class="text-sm space-y-1">
          <div class="flex justify-between">
            <span>{{ inv.invoiceNumber }}</span>
            <span class="font-medium">{{ formatCurrency(inv.totalAmount) }}</span>
          </div>
          <InvoiceStatusBadge :status="inv.status" />
        </div>
      </div>

      <USeparator />

      <div v-if="booking.status === 'confirmed'" class="flex gap-2">
        <UButton
          :to="`/bookings/${booking.id}`"
          variant="soft"
          icon="i-lucide-pencil"
          label="Bearbeiten"
        />
        <UButton
          variant="soft"
          color="error"
          icon="i-lucide-x"
          label="Stornieren"
          :loading="cancelling"
          @click="handleCancel('single')"
        />
        <UButton
          v-if="booking.seriesChildren && booking.seriesChildren.length > 0"
          variant="ghost"
          color="error"
          label="Serie stornieren"
          size="sm"
          @click="handleCancel('future')"
        />
      </div>
    </div>
  </USlideover>
</template>
