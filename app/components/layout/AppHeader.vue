<script setup lang="ts">
const { user, isAdmin } = useUserRole()
const { logout } = useOidcAuth()

const userMenuItems = computed(() => {
  const items: any[][] = [
    [
      { label: user.value?.displayName || 'Benutzer', type: 'label' },
    ],
    [
      { label: 'Profil', icon: 'i-lucide-user', to: '/profile' },
    ],
  ]

  if (isAdmin.value) {
    items.push([
      { label: 'Verwaltung', icon: 'i-lucide-settings', to: '/admin' },
    ])
  }

  items.push([
    { label: 'Abmelden', icon: 'i-lucide-log-out', click: () => logout() },
  ])

  return items
})
</script>

<template>
  <header class="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 px-4 h-14">
    <div class="flex items-center gap-3">
      <NuxtLink to="/" class="flex items-center gap-2 font-semibold text-lg">
        <IconTennis class="w-6 h-6 text-primary" />
        <span class="hidden sm:inline">Tennisplatz-Buchung</span>
      </NuxtLink>
    </div>

    <nav class="flex items-center gap-2">
      <UButton
        to="/"
        variant="ghost"
        icon="i-lucide-calendar"
        label="Kalender"
        class="hidden sm:flex"
      />
      <UButton
        to="/bookings/new"
        variant="soft"
        icon="i-lucide-plus"
        label="Neue Buchung"
      />
      <UDropdownMenu :items="userMenuItems">
        <UButton
          variant="ghost"
          icon="i-lucide-circle-user"
          size="lg"
        />
      </UDropdownMenu>
    </nav>
  </header>
</template>
