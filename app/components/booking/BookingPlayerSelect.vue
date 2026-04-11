<script setup lang="ts">
interface Player {
  profileId?: number
  guestName?: string
  isGuest: boolean
  label: string
}

const model = defineModel<Player[]>({ default: () => [] })

const { searchPlayers } = usePlayers()
const searchQuery = ref('')
const searchResults = ref<any[]>([])
const isSearching = ref(false)
const addingGuest = ref(false)
const guestName = ref('')

async function onSearch(q: string) {
  searchQuery.value = q
  if (q.length < 2) {
    searchResults.value = []
    return
  }
  isSearching.value = true
  try {
    searchResults.value = await searchPlayers(q) as any[]
  } finally {
    isSearching.value = false
  }
}

function addMember(member: any) {
  if (model.value.some(p => !p.isGuest && p.profileId === member.id)) return
  model.value = [
    ...model.value,
    {
      profileId: member.id,
      isGuest: false,
      label: `${member.firstName} ${member.lastName}`,
    },
  ]
  searchQuery.value = ''
  searchResults.value = []
}

function addGuest() {
  if (!guestName.value.trim()) return
  model.value = [
    ...model.value,
    {
      guestName: guestName.value.trim(),
      isGuest: true,
      label: `${guestName.value.trim()} (Gast)`,
    },
  ]
  guestName.value = ''
  addingGuest.value = false
}

function removePlayer(index: number) {
  model.value = model.value.filter((_, i) => i !== index)
}
</script>

<template>
  <div class="space-y-3">
    <label class="text-sm font-medium">Spieler</label>

    <!-- Selected players -->
    <div v-if="model.length > 0" class="flex flex-wrap gap-2">
      <UBadge
        v-for="(player, idx) in model"
        :key="idx"
        :color="player.isGuest ? 'warning' : 'success'"
        variant="subtle"
        size="lg"
        class="gap-1"
      >
        <UIcon :name="player.isGuest ? 'i-lucide-user-x' : 'i-lucide-user-check'" class="w-3 h-3" />
        {{ player.label }}
        <button class="ml-1 hover:text-red-500" @click="removePlayer(idx)">
          <UIcon name="i-lucide-x" class="w-3 h-3" />
        </button>
      </UBadge>
    </div>

    <!-- Search members -->
    <div class="relative">
      <UInput
        :model-value="searchQuery"
        placeholder="Mitglied suchen..."
        icon="i-lucide-search"
        @update:model-value="onSearch"
      />
      <div
        v-if="searchResults.length > 0"
        class="absolute z-20 top-full mt-1 w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-48 overflow-y-auto"
      >
        <button
          v-for="member in searchResults"
          :key="member.id"
          class="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-2"
          @click="addMember(member)"
        >
          <UIcon name="i-lucide-user-check" class="w-4 h-4 text-green-500" />
          {{ member.firstName }} {{ member.lastName }}
          <span v-if="member.email" class="text-gray-400 text-xs ml-auto">{{ member.email }}</span>
        </button>
      </div>
    </div>

    <!-- Add guest -->
    <div v-if="addingGuest" class="flex gap-2">
      <UInput
        v-model="guestName"
        placeholder="Name des Gastes"
        class="flex-1"
        @keyup.enter="addGuest"
      />
      <UButton icon="i-lucide-check" size="sm" @click="addGuest" />
      <UButton icon="i-lucide-x" variant="ghost" size="sm" @click="addingGuest = false" />
    </div>
    <UButton
      v-else
      variant="link"
      size="sm"
      icon="i-lucide-user-plus"
      label="Gast hinzufügen"
      @click="addingGuest = true"
    />
  </div>
</template>
