<script setup lang="ts">
const { isAdmin } = useUserRole()
const route = useRoute()

const navItems = computed(() => {
  const items = [
    { label: 'Kalender', icon: 'i-lucide-calendar', to: '/' },
    { label: 'Neue Buchung', icon: 'i-lucide-plus-circle', to: '/bookings/new' },
    { label: 'Profil', icon: 'i-lucide-user', to: '/profile' },
  ]

  if (isAdmin.value) {
    items.push(
      { label: '', icon: '', to: '' }, // separator
      { label: 'Verwaltung', icon: 'i-lucide-settings', to: '/admin' },
    )
  }

  return items.filter(i => i.label)
})
</script>

<template>
  <nav class="hidden lg:flex flex-col gap-1 p-3 w-56 border-r border-gray-200 dark:border-gray-800 min-h-[calc(100vh-3.5rem)]">
    <NuxtLink
      v-for="item in navItems"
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
</template>
