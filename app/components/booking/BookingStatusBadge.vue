<script setup lang="ts">
const props = defineProps<{ status: string }>()

const color = computed(() => {
  switch (props.status) {
    case 'confirmed': return 'success' as const
    case 'cancelled': return 'error' as const
    default: return 'neutral' as const
  }
})

const label = computed(() => {
  switch (props.status) {
    case 'confirmed': return 'Bestätigt'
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
