<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const toast = useToast()
const { data: accessories, refresh } = useFetch('/api/accessories', { query: { all: 'true' } })

const showForm = ref(false)
const editing = ref<any>(null)
const form = ref({ name: '', description: '', maxCapacity: 1, requiresCourt: true })
const submitting = ref(false)

function openCreate() {
  editing.value = null
  form.value = { name: '', description: '', maxCapacity: 1, requiresCourt: true }
  showForm.value = true
}

function openEdit(acc: any) {
  editing.value = acc
  form.value = {
    name: acc.name,
    description: acc.description || '',
    maxCapacity: acc.maxCapacity,
    requiresCourt: acc.requiresCourt,
  }
  showForm.value = true
}

async function handleSave() {
  submitting.value = true
  try {
    if (editing.value) {
      await $fetch(`/api/accessories/${editing.value.id}`, { method: 'PATCH', body: form.value })
      toast.add({ title: 'Zubehör aktualisiert', color: 'success' })
    } else {
      await $fetch('/api/accessories', { method: 'POST', body: form.value })
      toast.add({ title: 'Zubehör erstellt', color: 'success' })
    }
    showForm.value = false
    refresh()
  } catch (e: any) {
    toast.add({ title: 'Fehler', description: e.data?.message, color: 'error' })
  } finally {
    submitting.value = false
  }
}

async function handleToggle(acc: any) {
  await $fetch(`/api/accessories/${acc.id}`, {
    method: 'PATCH',
    body: { isActive: !acc.isActive },
  })
  refresh()
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Zubehör verwalten</h1>
      <UButton icon="i-lucide-plus" label="Neues Zubehör" @click="openCreate" />
    </div>

    <UCard>
      <div v-if="accessories && accessories.length > 0" class="divide-y divide-gray-100 dark:divide-gray-800">
        <div
          v-for="acc in accessories"
          :key="acc.id"
          class="flex items-center justify-between py-3 px-2"
        >
          <div class="flex items-center gap-3">
            <UIcon name="i-lucide-package" class="w-5 h-5" :class="acc.isActive ? 'text-blue-500' : 'text-gray-300'" />
            <div>
              <div class="font-medium" :class="!acc.isActive && 'text-gray-400 line-through'">{{ acc.name }}</div>
              <div class="text-xs text-gray-400">
                Max: {{ acc.maxCapacity }} &middot; {{ acc.requiresCourt ? 'Nur mit Platz' : 'Unabhängig buchbar' }}
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <USwitch :model-value="acc.isActive" @update:model-value="handleToggle(acc)" />
            <UButton variant="ghost" icon="i-lucide-pencil" size="xs" @click="openEdit(acc)" />
          </div>
        </div>
      </div>
      <div v-else class="text-center py-8 text-gray-400">Kein Zubehör vorhanden</div>
    </UCard>

    <UModal v-model:open="showForm">
      <template #header>
        <span>{{ editing ? 'Zubehör bearbeiten' : 'Neues Zubehör' }}</span>
      </template>
      <form class="space-y-4 p-4" @submit.prevent="handleSave">
        <UFormField label="Name">
          <UInput v-model="form.name" placeholder="z.B. Ballmaschine" class="w-full" />
        </UFormField>
        <UFormField label="Beschreibung">
          <UInput v-model="form.description" placeholder="Optional" class="w-full" />
        </UFormField>
        <UFormField label="Maximale Kapazität">
          <UInput v-model.number="form.maxCapacity" type="number" min="1" class="w-full" />
        </UFormField>
        <div class="flex items-center gap-2">
          <USwitch v-model="form.requiresCourt" />
          <label class="text-sm">Nur mit Platzbuchung</label>
        </div>
        <div class="flex gap-2 justify-end">
          <UButton variant="ghost" label="Abbrechen" @click="showForm = false" />
          <UButton type="submit" :label="editing ? 'Speichern' : 'Erstellen'" :loading="submitting" />
        </div>
      </form>
    </UModal>
  </div>
</template>
