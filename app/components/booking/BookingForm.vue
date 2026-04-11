<script setup lang="ts">
import { OPENING_HOUR, CLOSING_HOUR, SLOT_DURATION_MINUTES } from '~~/shared/utils/constants'
import { expandRecurrence } from '~~/shared/utils/recurrence'

const props = defineProps<{
  initialCourtId?: number
  initialDate?: string
  initialStartTime?: string
}>()

const emit = defineEmits<{ saved: [booking: any] }>()

const toast = useToast()
const router = useRouter()
const { createBooking } = useBookings()
const { data: courts } = useCourts()

const submitting = ref(false)

// Form state
const courtId = ref<number | undefined>(props.initialCourtId)
const date = ref(props.initialDate || toISODate(new Date()))
const startTime = ref(props.initialStartTime || '09:00')
const endTime = ref(props.initialStartTime ? addMinutes(props.initialStartTime, 60) : '10:00')
const notes = ref('')
const players = ref<any[]>([])
const selectedAccessories = ref<any[]>([])
const recurrence = ref<any>(undefined)

// Time options
const timeOptions = computed(() => {
  const options = []
  for (let h = OPENING_HOUR; h <= CLOSING_HOUR; h++) {
    for (let m = 0; m < 60; m += SLOT_DURATION_MINUTES) {
      if (h === CLOSING_HOUR && m > 0) break
      const time = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
      options.push({ value: time, label: time })
    }
  }
  return options
})

// Court options
const courtOptions = computed(() => {
  if (!courts.value) return []
  return courts.value.map((c: any) => ({ value: c.id, label: c.name }))
})

// Recurrence preview
const recurrencePreview = computed(() => {
  if (!recurrence.value || !date.value) return []
  return expandRecurrence(date.value, {
    ...recurrence.value,
    dayOfWeek: new Date(date.value + 'T00:00:00').getDay(),
  })
})

async function handleSubmit() {
  if (players.value.length === 0) {
    toast.add({ title: 'Bitte mindestens einen Spieler hinzufügen', color: 'warning' })
    return
  }

  submitting.value = true
  try {
    const booking = await createBooking({
      courtId: courtId.value,
      date: date.value,
      startTime: startTime.value,
      endTime: endTime.value,
      notes: notes.value || undefined,
      players: players.value.map((p: any) => ({
        profileId: p.profileId,
        guestName: p.guestName,
        isGuest: p.isGuest,
      })),
      accessories: selectedAccessories.value.length > 0
        ? selectedAccessories.value.map((a: any) => ({
            accessoryId: a.accessoryId,
            quantity: a.quantity,
          }))
        : undefined,
      recurrence: recurrence.value,
    })

    toast.add({ title: 'Buchung erstellt', color: 'success' })
    emit('saved', booking)
    router.push('/')
  } catch (e: any) {
    toast.add({
      title: 'Fehler',
      description: e.data?.message || 'Buchung konnte nicht erstellt werden',
      color: 'error',
    })
  } finally {
    submitting.value = false
  }
}

function addMinutes(time: string, minutes: number): string {
  const parts = time.split(':').map(Number)
  const h = parts[0] ?? 0
  const m = parts[1] ?? 0
  const total = h * 60 + m + minutes
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}
</script>

<template>
  <form class="space-y-6" @submit.prevent="handleSubmit">
    <!-- Court -->
    <UFormField label="Platz">
      <USelect
        v-model="courtId"
        :items="courtOptions"
        value-key="value"
        placeholder="Platz wählen (optional für Nur-Zubehör)"
        class="w-full"
      />
    </UFormField>

    <!-- Date & Time -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <UFormField label="Datum">
        <UInput v-model="date" type="date" class="w-full" />
      </UFormField>
      <UFormField label="Von">
        <USelect v-model="startTime" :items="timeOptions" value-key="value" class="w-full" />
      </UFormField>
      <UFormField label="Bis">
        <USelect v-model="endTime" :items="timeOptions" value-key="value" class="w-full" />
      </UFormField>
    </div>

    <USeparator />

    <!-- Players -->
    <BookingPlayerSelect v-model="players" />

    <USeparator />

    <!-- Accessories -->
    <BookingAccessorySelect
      v-model="selectedAccessories"
      :date="date"
      :start-time="startTime"
      :end-time="endTime"
    />

    <USeparator />

    <!-- Recurrence -->
    <BookingRecurrenceSelect v-model="recurrence" />

    <!-- Recurrence preview -->
    <div v-if="recurrencePreview.length > 0" class="space-y-2">
      <p class="text-sm text-gray-500">
        {{ recurrencePreview.length + 1 }} Termine (inkl. {{ formatDateDE(date) }}):
      </p>
      <div class="flex flex-wrap gap-1">
        <UBadge variant="subtle" size="xs">{{ formatDateDE(date) }}</UBadge>
        <UBadge v-for="d in recurrencePreview" :key="d" variant="outline" size="xs">
          {{ formatDateDE(d) }}
        </UBadge>
      </div>
    </div>

    <USeparator />

    <!-- Notes -->
    <UFormField label="Notizen">
      <UTextarea v-model="notes" placeholder="Optionale Notizen..." :rows="2" class="w-full" />
    </UFormField>

    <!-- Submit -->
    <div class="flex gap-2 pt-2">
      <UButton
        type="submit"
        label="Buchung erstellen"
        icon="i-lucide-check"
        :loading="submitting"
        size="lg"
      />
      <UButton
        variant="ghost"
        label="Abbrechen"
        @click="router.back()"
      />
    </div>
  </form>
</template>
