<script setup lang="ts">
import { OPENING_HOUR, CLOSING_HOUR, SLOT_DURATION_MINUTES } from '~~/shared/utils/constants'

const { currentDate, view, weekDays, dateRange, goToday, goNext, goPrev } = useCalendar()
const { data: courts } = useCourts()

const { data: bookings, refresh } = useFetch('/api/bookings/calendar', {
  query: dateRange,
  watch: [dateRange],
})

const selectedBookingId = ref<number | null>(null)
const showDetail = ref(false)

// Generate time slots
const timeSlots = computed(() => {
  const slots = []
  for (let h = OPENING_HOUR; h < CLOSING_HOUR; h++) {
    for (let m = 0; m < 60; m += SLOT_DURATION_MINUTES) {
      slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`)
    }
  }
  return slots
})

// Map bookings by court and date
function getBookingsForSlot(courtId: number, date: string, time: string) {
  if (!bookings.value) return []
  return bookings.value.filter((b: any) =>
    b.courtId === courtId
    && b.date === date
    && b.startTime.slice(0, 5) <= time
    && b.endTime.slice(0, 5) > time,
  )
}

function getBookingStartingAt(courtId: number, date: string, time: string) {
  if (!bookings.value) return null
  return bookings.value.find((b: any) =>
    b.courtId === courtId
    && b.date === date
    && b.startTime.slice(0, 5) === time,
  )
}

function getBookingSpan(booking: any): number {
  const [sh, sm] = booking.startTime.split(':').map(Number)
  const [eh, em] = booking.endTime.split(':').map(Number)
  return ((eh * 60 + em) - (sh * 60 + sm)) / SLOT_DURATION_MINUTES
}

function handleSlotClick(courtId: number, date: string, time: string) {
  navigateTo({
    path: '/bookings/new',
    query: { courtId, date, startTime: time },
  })
}

function handleBookingClick(id: number) {
  selectedBookingId.value = id
  showDetail.value = true
}

function handleCancelled() {
  refresh()
}

const displayDays = computed(() => {
  if (view.value === 'day') {
    return [currentDate.value]
  }
  return weekDays.value
})
</script>

<template>
  <div class="space-y-4">
    <!-- Navigation -->
    <div class="flex items-center justify-between flex-wrap gap-2">
      <div class="flex items-center gap-2">
        <UButton variant="outline" icon="i-lucide-chevron-left" size="sm" @click="goPrev" />
        <UButton variant="outline" label="Heute" size="sm" @click="goToday" />
        <UButton variant="outline" icon="i-lucide-chevron-right" size="sm" @click="goNext" />
      </div>
      <div class="text-lg font-semibold">
        <template v-if="view === 'week'">
          {{ weekDays[0] ? formatDayMonth(weekDays[0]) : '' }} &ndash; {{ weekDays[6] ? formatDayMonth(weekDays[6]) : '' }}
        </template>
        <template v-else>
          {{ formatDateDE(currentDate) }}
        </template>
      </div>
      <div class="flex gap-1">
        <UButton
          :variant="view === 'week' ? 'soft' : 'ghost'"
          label="Woche"
          size="sm"
          @click="view = 'week'"
        />
        <UButton
          :variant="view === 'day' ? 'soft' : 'ghost'"
          label="Tag"
          size="sm"
          @click="view = 'day'"
        />
      </div>
    </div>

    <!-- Calendar Grid -->
    <div class="overflow-x-auto border rounded-lg border-gray-200 dark:border-gray-800">
      <div v-for="day in displayDays" :key="day.toISOString()" class="min-w-[600px]">
        <!-- Day header -->
        <div
          class="sticky top-0 z-10 bg-gray-100 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-3 py-2 font-medium text-sm"
          :class="isToday(day) ? 'text-primary' : ''"
        >
          {{ formatDateShort(day) }}
        </div>

        <!-- Court headers -->
        <div class="grid border-b border-gray-200 dark:border-gray-800" :style="{ gridTemplateColumns: `4rem repeat(${courts?.length || 6}, minmax(100px, 1fr))` }">
          <div class="px-2 py-1 text-xs text-gray-400 border-r border-gray-200 dark:border-gray-800">Zeit</div>
          <div
            v-for="court in courts"
            :key="court.id"
            class="px-2 py-1 text-xs font-medium text-center border-r border-gray-200 dark:border-gray-800 last:border-r-0"
          >
            {{ court.name }}
          </div>
        </div>

        <!-- Time slots -->
        <div
          v-for="time in timeSlots"
          :key="time"
          class="grid border-b border-gray-100 dark:border-gray-800/50"
          :style="{ gridTemplateColumns: `4rem repeat(${courts?.length || 6}, minmax(100px, 1fr))` }"
        >
          <div class="px-2 py-1 text-xs text-gray-400 border-r border-gray-200 dark:border-gray-800 whitespace-nowrap">
            {{ time }}
          </div>
          <div
            v-for="court in courts"
            :key="court.id"
            class="relative px-0.5 py-0.5 border-r border-gray-100 dark:border-gray-800/50 last:border-r-0 min-h-[2rem]"
          >
            <!-- Booking starting at this slot -->
            <template v-if="getBookingStartingAt(court.id, toISODate(day), time)">
              <BookingCard
                :booking="getBookingStartingAt(court.id, toISODate(day), time)!"
                @click="handleBookingClick"
              />
            </template>
            <!-- Empty slot (no booking occupying it) -->
            <button
              v-else-if="getBookingsForSlot(court.id, toISODate(day), time).length === 0"
              class="w-full h-full min-h-[2rem] hover:bg-primary/5 rounded transition-colors cursor-pointer"
              @click="handleSlotClick(court.id, toISODate(day), time)"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Booking detail slideover -->
    <BookingDetailModal
      :booking-id="selectedBookingId"
      :open="showDetail"
      @update:open="showDetail = $event"
      @cancelled="handleCancelled"
    />
  </div>
</template>
