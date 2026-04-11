<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const toast = useToast()
const { data: courts, refresh } = useFetch('/api/courts', { query: { all: 'true' } })

const showForm = ref(false)
const editingCourt = ref<any>(null)
const form = ref({ name: '', description: '', sortOrder: 0 })
const submitting = ref(false)

function openCreate() {
  editingCourt.value = null
  form.value = { name: '', description: '', sortOrder: 0 }
  showForm.value = true
}

function openEdit(court: any) {
  editingCourt.value = court
  form.value = { name: court.name, description: court.description || '', sortOrder: court.sortOrder }
  showForm.value = true
}

async function handleSave() {
  submitting.value = true
  try {
    if (editingCourt.value) {
      await $fetch(`/api/courts/${editingCourt.value.id}`, { method: 'PATCH', body: form.value })
      toast.add({ title: 'Platz aktualisiert', color: 'success' })
    } else {
      await $fetch('/api/courts', { method: 'POST', body: form.value })
      toast.add({ title: 'Platz erstellt', color: 'success' })
    }
    showForm.value = false
    refresh()
  } catch (e: any) {
    toast.add({ title: 'Fehler', description: e.data?.message, color: 'error' })
  } finally {
    submitting.value = false
  }
}

async function handleToggle(court: any) {
  await $fetch(`/api/courts/${court.id}`, {
    method: 'PATCH',
    body: { isActive: !court.isActive },
  })
  refresh()
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Plätze verwalten</h1>
      <UButton icon="i-lucide-plus" label="Neuer Platz" @click="openCreate" />
    </div>

    <UCard>
      <div v-if="courts && courts.length > 0" class="divide-y divide-gray-100 dark:divide-gray-800">
        <div
          v-for="court in courts"
          :key="court.id"
          class="flex items-center justify-between py-3 px-2"
        >
          <div class="flex items-center gap-3">
            <UIcon name="i-lucide-map-pin" class="w-5 h-5" :class="court.isActive ? 'text-green-500' : 'text-gray-300'" />
            <div>
              <div class="font-medium" :class="!court.isActive && 'text-gray-400 line-through'">{{ court.name }}</div>
              <div v-if="court.description" class="text-xs text-gray-400">{{ court.description }}</div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <USwitch :model-value="court.isActive" @update:model-value="handleToggle(court)" />
            <UButton variant="ghost" icon="i-lucide-pencil" size="xs" @click="openEdit(court)" />
          </div>
        </div>
      </div>
      <div v-else class="text-center py-8 text-gray-400">Keine Plätze vorhanden</div>
    </UCard>

    <!-- Form Modal -->
    <UModal v-model:open="showForm">
      <template #header>
        <span>{{ editingCourt ? 'Platz bearbeiten' : 'Neuer Platz' }}</span>
      </template>
      <form class="space-y-4 p-4" @submit.prevent="handleSave">
        <UFormField label="Name">
          <UInput v-model="form.name" placeholder="z.B. Platz 1" class="w-full" />
        </UFormField>
        <UFormField label="Beschreibung">
          <UInput v-model="form.description" placeholder="Optional" class="w-full" />
        </UFormField>
        <UFormField label="Reihenfolge">
          <UInput v-model.number="form.sortOrder" type="number" class="w-full" />
        </UFormField>
        <div class="flex gap-2 justify-end">
          <UButton variant="ghost" label="Abbrechen" @click="showForm = false" />
          <UButton type="submit" :label="editingCourt ? 'Speichern' : 'Erstellen'" :loading="submitting" />
        </div>
      </form>
    </UModal>
  </div>
</template>
