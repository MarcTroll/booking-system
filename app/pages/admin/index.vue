<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const { data: stats } = useFetch('/api/admin/stats')
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold">Dashboard</h1>

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <UCard>
        <div class="text-center">
          <div class="text-3xl font-bold text-primary">{{ stats?.bookingsToday ?? '-' }}</div>
          <div class="text-sm text-gray-500 mt-1">Buchungen heute</div>
        </div>
      </UCard>
      <UCard>
        <div class="text-center">
          <div class="text-3xl font-bold text-primary">{{ stats?.bookingsThisWeek ?? '-' }}</div>
          <div class="text-sm text-gray-500 mt-1">Buchungen diese Woche</div>
        </div>
      </UCard>
      <UCard>
        <div class="text-center">
          <div class="text-3xl font-bold text-green-600">{{ stats ? formatCurrency(stats.revenueThisMonth) : '-' }}</div>
          <div class="text-sm text-gray-500 mt-1">Umsatz diesen Monat</div>
        </div>
      </UCard>
      <UCard>
        <div class="text-center">
          <div class="text-3xl font-bold text-amber-600">{{ stats?.outstandingInvoicesCount ?? '-' }}</div>
          <div class="text-sm text-gray-500 mt-1">Offene Rechnungen</div>
          <div v-if="stats" class="text-xs text-gray-400">{{ formatCurrency(stats.outstandingInvoicesTotal) }}</div>
        </div>
      </UCard>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <span class="font-medium">Schnellzugriff</span>
          </div>
        </template>
        <div class="grid grid-cols-2 gap-2">
          <UButton to="/admin/bookings" variant="soft" icon="i-lucide-calendar-check" label="Buchungen" block />
          <UButton to="/admin/courts" variant="soft" icon="i-lucide-map-pin" label="Plätze" block />
          <UButton to="/admin/accessories" variant="soft" icon="i-lucide-package" label="Zubehör" block />
          <UButton to="/admin/pricing" variant="soft" icon="i-lucide-euro" label="Preise" block />
          <UButton to="/admin/invoices" variant="soft" icon="i-lucide-receipt" label="Rechnungen" block />
          <UButton to="/admin/players" variant="soft" icon="i-lucide-users" label="Spieler" block />
        </div>
      </UCard>
    </div>
  </div>
</template>
