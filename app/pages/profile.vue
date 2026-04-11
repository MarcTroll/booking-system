<script setup lang="ts">
const { user, profiles } = useUserRole()
const { data: myBookings } = useFetch('/api/bookings', {
  query: { limit: '10' },
})
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <h1 class="text-2xl font-bold">Mein Profil</h1>

    <!-- User info -->
    <UCard>
      <div class="flex items-center gap-4">
        <div class="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <UIcon name="i-lucide-user" class="w-8 h-8 text-primary" />
        </div>
        <div>
          <h2 class="text-lg font-semibold">{{ user?.displayName }}</h2>
          <p class="text-sm text-gray-500">{{ user?.email }}</p>
          <UBadge v-if="user?.role === 'admin'" color="primary" variant="subtle" size="xs" class="mt-1">
            Administrator
          </UBadge>
        </div>
      </div>
    </UCard>

    <!-- Linked profiles -->
    <UCard v-if="profiles.length > 0">
      <template #header>
        <span class="font-medium">Verknüpfte Vereinsprofile</span>
      </template>
      <div class="space-y-2">
        <div v-for="p in profiles" :key="p.id" class="flex items-center gap-2 text-sm">
          <UIcon name="i-lucide-user-check" class="w-4 h-4 text-green-500" />
          <span>{{ p.firstName }} {{ p.lastName }}</span>
          <UBadge variant="outline" size="xs">ID: {{ p.id }}</UBadge>
        </div>
      </div>
    </UCard>

    <!-- My bookings -->
    <UCard>
      <template #header>
        <span class="font-medium">Meine letzten Buchungen</span>
      </template>
      <div v-if="myBookings && myBookings.length > 0" class="divide-y divide-gray-100 dark:divide-gray-800">
        <NuxtLink
          v-for="booking in myBookings"
          :key="booking.id"
          :to="`/bookings/${booking.id}`"
          class="flex items-center justify-between py-3 hover:bg-gray-50 dark:hover:bg-gray-900/50 px-2 rounded"
        >
          <div class="flex items-center gap-3">
            <UIcon name="i-lucide-calendar" class="w-4 h-4 text-gray-400" />
            <div>
              <div class="font-medium text-sm">
                {{ booking.court?.name || 'Nur Zubehör' }}
              </div>
              <div class="text-xs text-gray-400">
                {{ formatDateDE(booking.date) }} &middot; {{ booking.startTime.slice(0, 5) }}&ndash;{{ booking.endTime.slice(0, 5) }}
              </div>
            </div>
          </div>
          <BookingStatusBadge :status="booking.status" />
        </NuxtLink>
      </div>
      <div v-else class="text-center py-6 text-gray-400 text-sm">
        Noch keine Buchungen vorhanden
      </div>
    </UCard>
  </div>
</template>
