<script setup lang="ts">
const route = useRoute()

const adminNavItems = [
  { label: 'Dashboard', icon: 'i-lucide-layout-dashboard', to: '/admin' },
  { label: 'Buchungen', icon: 'i-lucide-calendar-check', to: '/admin/bookings' },
  { label: 'Plätze', icon: 'i-lucide-map-pin', to: '/admin/courts' },
  { label: 'Zubehör', icon: 'i-lucide-package', to: '/admin/accessories' },
  { label: 'Preise', icon: 'i-lucide-euro', to: '/admin/pricing' },
  { label: 'Rechnungen', icon: 'i-lucide-receipt', to: '/admin/invoices' },
  { label: 'Spieler', icon: 'i-lucide-users', to: '/admin/players' },
]
</script>

<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950">
    <LayoutAppHeader />
    <div class="flex">
      <nav class="hidden md:flex flex-col gap-1 p-3 w-56 border-r border-gray-200 dark:border-gray-800 min-h-[calc(100vh-3.5rem)]">
        <NuxtLink to="/" class="flex items-center gap-2 px-3 py-2 mb-2 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
          <UIcon name="i-lucide-arrow-left" class="w-4 h-4" />
          Zurück zum Kalender
        </NuxtLink>
        <div class="px-3 py-1 text-xs font-semibold uppercase text-gray-400 dark:text-gray-500 tracking-wider">
          Verwaltung
        </div>
        <NuxtLink
          v-for="item in adminNavItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors"
          :class="route.path === item.to
            ? 'bg-primary/10 text-primary font-medium'
            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'"
        >
          <UIcon :name="item.icon" class="w-4 h-4" />
          {{ item.label }}
        </NuxtLink>
      </nav>
      <main class="flex-1 p-4 sm:p-6 max-w-7xl mx-auto w-full">
        <!-- Mobile admin nav -->
        <div class="md:hidden mb-4 overflow-x-auto">
          <div class="flex gap-1 min-w-max">
            <UButton
              v-for="item in adminNavItems"
              :key="item.to"
              :to="item.to"
              :variant="route.path === item.to ? 'soft' : 'ghost'"
              :icon="item.icon"
              :label="item.label"
              size="sm"
            />
          </div>
        </div>
        <slot />
      </main>
    </div>
  </div>
</template>
