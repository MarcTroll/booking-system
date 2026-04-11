<script setup lang="ts">
const props = defineProps<{ status: string }>()

const color = computed(() => {
  switch (props.status) {
    case 'open': return 'warning' as const
    case 'paid': return 'success' as const
    case 'cancelled': return 'error' as const
    default: return 'neutral' as const
  }
})

const label = computed(() => {
  switch (props.status) {
    case 'open': return 'Offen'
    case 'paid': return 'Bezahlt'
    case 'cancelled': return 'Storniert'
    default: return props.status
  }
})
</script>

<template>
  <UBadge :color="color" variant="subtle" size="xs">
    {{ label }}
  </UBadge>
</template>
