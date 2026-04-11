<script setup lang="ts">
const route = useRoute()
const router = useRouter()
const toast = useToast()
const bookingId = Number(route.params.id)

const { data: booking, status } = useFetch(`/api/bookings/${bookingId}`)
const { updateBooking, cancelBooking } = useBookings()

const submitting = ref(false)

// Form state (populated from booking data)
const notes = ref('')

watch(booking, (b) => {
  if (b) {
    notes.value = b.notes || ''
  }
}, { immediate: true })

async function handleSave() {
  submitting.value = true
  try {
    await updateBooking(bookingId, {
      notes: notes.value,
    })
    toast.add({ title: 'Buchung aktualisiert', color: 'success' })
    router.push('/')
  } catch (e: any) {
    toast.add({ title: 'Fehler', description: e.data?.message, color: 'error' })
  } finally {
    submitting.value = false
  }
}

async function handleCancel() {
  try {
    await cancelBooking(bookingId)
    toast.add({ title: 'Buchung storniert', color: 'success' })
    router.push('/')
  } catch (e: any) {
    toast.add({ title: 'Fehler', description: e.data?.message, color: 'error' })
  }
}
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <h1 class="text-2xl font-bold mb-6">Buchung bearbeiten</h1>

    <div v-if="status === 'pending'" class="flex justify-center py-12">
      <UIcon name="i-lucide-loader-2" class="w-8 h-8 animate-spin" />
    </div>

    <UCard v-else-if="booking">
      <div class="space-y-6">
        <!-- Read-only info -->
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span class="text-gray-500">Platz</span>
            <p class="font-medium">{{ booking.court?.name || 'Nur Zubehör' }}</p>
          </div>
          <div>
            <span class="text-gray-500">Status</span>
            <div><BookingStatusBadge :status="booking.status" /></div>
          </div>
          <div>
            <span class="text-gray-500">Datum</span>
            <p class="font-medium">{{ formatDateDE(booking.date) }}</p>
          </div>
          <div>
            <span class="text-gray-500">Zeit</span>
            <p class="font-medium">{{ booking.startTime.slice(0, 5) }} &ndash; {{ booking.endTime.slice(0, 5) }}</p>
          </div>
        </div>

        <USeparator />

        <div v-if="booking.players?.length > 0">
          <h3 class="text-sm font-medium mb-2">Spieler</h3>
          <div class="flex flex-wrap gap-2">
            <UBadge
              v-for="p in booking.players"
              :key="p.id"
              :color="p.isGuest ? 'warning' : 'success'"
              variant="subtle"
            >
              {{ p.isGuest ? `${p.guestName} (Gast)` : `${p.profile?.firstName} ${p.profile?.lastName}` }}
            </UBadge>
          </div>
        </div>

        <USeparator />

        <!-- Editable fields -->
        <UFormField label="Notizen">
          <UTextarea v-model="notes" :rows="3" class="w-full" />
        </UFormField>

        <div class="flex gap-2 pt-2">
          <UButton
            label="Speichern"
            icon="i-lucide-check"
            :loading="submitting"
            @click="handleSave"
          />
          <UButton
            v-if="booking.status === 'confirmed'"
            variant="soft"
            color="error"
            label="Stornieren"
            icon="i-lucide-x"
            @click="handleCancel"
          />
          <UButton variant="ghost" label="Zurück" @click="router.back()" />
        </div>
      </div>
    </UCard>
  </div>
</template>
