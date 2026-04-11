<script setup lang="ts">
defineProps<{
  booking: {
    id: number
    startTime: string
    endTime: string
    status: string
    court?: { name: string } | null
    bookedBy?: { displayName: string } | null
    players?: Array<{
      isGuest: boolean
      guestName?: string | null
      profile?: { firstName: string; lastName: string } | null
    }>
  }
}>()

defineEmits<{ click: [id: number] }>()
</script>

<template>
  <button
    class="w-full text-left px-2 py-1 rounded text-xs leading-tight transition-colors"
    :class="booking.status === 'cancelled'
      ? 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-400 line-through opacity-60'
      : 'bg-primary/10 text-primary hover:bg-primary/20 cursor-pointer'"
    @click="$emit('click', booking.id)"
  >
    <div class="font-medium truncate">
      {{ booking.startTime.slice(0, 5) }}&ndash;{{ booking.endTime.slice(0, 5) }}
    </div>
    <div v-if="booking.players && booking.players.length > 0" class="truncate opacity-80">
      {{ booking.players.map(p => p.isGuest ? p.guestName : `${p.profile?.firstName} ${p.profile?.lastName}`).join(', ') }}
    </div>
  </button>
</template>
