<script setup lang="ts">
interface RecurrenceConfig {
  frequency: 'weekly' | 'biweekly' | 'monthly'
  endDate: string
}

const model = defineModel<RecurrenceConfig | undefined>()

const enabled = ref(!!model.value)
const frequency = ref<'weekly' | 'biweekly' | 'monthly'>(model.value?.frequency || 'weekly')
const endDate = ref(model.value?.endDate || '')

const frequencyOptions = [
  { value: 'weekly', label: 'Wöchentlich' },
  { value: 'biweekly', label: 'Alle 2 Wochen' },
  { value: 'monthly', label: 'Monatlich' },
]

watch([enabled, frequency, endDate], () => {
  if (enabled.value && endDate.value) {
    model.value = { frequency: frequency.value, endDate: endDate.value }
  } else {
    model.value = undefined
  }
})
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center gap-2">
      <USwitch v-model="enabled" />
      <label class="text-sm font-medium">Wiederholung</label>
    </div>

    <div v-if="enabled" class="space-y-3 pl-2 border-l-2 border-primary/20 ml-2">
      <UFormField label="Häufigkeit">
        <USelect v-model="frequency" :items="frequencyOptions" value-key="value" class="w-full" />
      </UFormField>

      <UFormField label="Wiederholen bis">
        <UInput v-model="endDate" type="date" class="w-full" />
      </UFormField>
    </div>
  </div>
</template>
