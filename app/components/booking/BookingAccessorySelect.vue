<script setup lang="ts">
interface SelectedAccessory {
  accessoryId: number
  quantity: number
  name: string
}

const props = defineProps<{
  date: string
  startTime: string
  endTime: string
}>()

const model = defineModel<SelectedAccessory[]>({ default: () => [] })

const { data: availability, refresh } = useFetch('/api/accessories/availability', {
  query: computed(() => ({
    date: props.date,
    startTime: props.startTime,
    endTime: props.endTime,
  })),
  watch: [() => props.date, () => props.startTime, () => props.endTime],
  immediate: false,
})

watch([() => props.date, () => props.startTime, () => props.endTime], () => {
  if (props.date && props.startTime && props.endTime) {
    refresh()
  }
}, { immediate: true })

function toggle(acc: any) {
  const existing = model.value.findIndex(a => a.accessoryId === acc.id)
  if (existing >= 0) {
    model.value = model.value.filter((_, i) => i !== existing)
  } else if (acc.available > 0) {
    model.value = [
      ...model.value,
      { accessoryId: acc.id, quantity: 1, name: acc.name },
    ]
  }
}

function isSelected(id: number) {
  return model.value.some(a => a.accessoryId === id)
}
</script>

<template>
  <div class="space-y-3">
    <label class="text-sm font-medium">Zubehör</label>
    <div v-if="availability && availability.length > 0" class="space-y-2">
      <div
        v-for="acc in availability"
        :key="acc.id"
        class="flex items-center justify-between px-3 py-2 border rounded-lg text-sm cursor-pointer transition-colors"
        :class="isSelected(acc.id)
          ? 'border-primary bg-primary/5'
          : acc.available > 0
            ? 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
            : 'border-gray-200 dark:border-gray-700 opacity-50 cursor-not-allowed'"
        @click="toggle(acc)"
      >
        <div class="flex items-center gap-2">
          <UIcon name="i-lucide-package" class="w-4 h-4" />
          <span>{{ acc.name }}</span>
        </div>
        <UBadge :color="acc.available > 0 ? 'success' : 'error'" variant="subtle" size="xs">
          {{ acc.available }}/{{ acc.maxCapacity }} verfügbar
        </UBadge>
      </div>
    </div>
    <p v-else class="text-sm text-gray-400">
      {{ date && startTime && endTime ? 'Kein Zubehör verfügbar' : 'Datum und Zeit wählen, um Verfügbarkeit zu sehen' }}
    </p>
  </div>
</template>
