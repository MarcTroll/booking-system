<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const toast = useToast()
const { data: players, refresh } = useFetch('/api/players', { query: { limit: '100' } })
const syncing = ref(false)

async function handleSync() {
  syncing.value = true
  try {
    await $fetch('/api/players/sync', { method: 'POST' })
    toast.add({ title: 'Synchronisierung gestartet', color: 'success' })
    refresh()
  } catch (e: any) {
    toast.add({ title: 'Fehler', description: e.data?.message, color: 'error' })
  } finally {
    syncing.value = false
  }
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Spielerprofile</h1>
      <UButton
        icon="i-lucide-refresh-cw"
        label="Sync starten"
        :loading="syncing"
        @click="handleSync"
      />
    </div>

    <UCard>
      <div v-if="players && players.length > 0" class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-800">
              <th class="text-left py-2 px-3 font-medium text-gray-500">ID</th>
              <th class="text-left py-2 px-3 font-medium text-gray-500">Name</th>
              <th class="text-left py-2 px-3 font-medium text-gray-500">E-Mail</th>
              <th class="text-left py-2 px-3 font-medium text-gray-500">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="player in players"
              :key="player.id"
              class="border-b border-gray-100 dark:border-gray-800/50"
            >
              <td class="py-2 px-3 font-mono text-xs text-gray-400">{{ player.id }}</td>
              <td class="py-2 px-3 font-medium">{{ player.firstName }} {{ player.lastName }}</td>
              <td class="py-2 px-3 text-gray-500">{{ player.email || '-' }}</td>
              <td class="py-2 px-3">
                <UBadge
                  :color="player.status === 'active' ? 'success' : 'neutral'"
                  variant="subtle"
                  size="xs"
                >
                  {{ player.status || 'Unbekannt' }}
                </UBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="text-center py-8 text-gray-400">
        Keine Profile vorhanden. Starte die Synchronisierung, um Profile aus der externen API zu laden.
      </div>
    </UCard>
  </div>
</template>
