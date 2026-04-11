<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const toast = useToast()
const { data: pricing, refresh } = useFetch('/api/pricing', { query: { all: 'true' } })
const { data: accessories } = useFetch('/api/accessories')

const showForm = ref(false)
const editing = ref<any>(null)
const form = ref({
  name: '',
  category: 'court_member' as string,
  accessoryId: undefined as number | undefined,
  pricePerHour: '',
  validFrom: toISODate(new Date()),
  validTo: '',
})
const submitting = ref(false)

const categoryOptions = [
  { value: 'court_member', label: 'Platzgebühr Mitglied' },
  { value: 'court_guest', label: 'Platzgebühr Gast' },
  { value: 'accessory', label: 'Zubehör' },
]

const accessoryOptions = computed(() =>
  (accessories.value || []).map((a: any) => ({ value: a.id, label: a.name })),
)

function openCreate() {
  editing.value = null
  form.value = {
    name: '',
    category: 'court_member',
    accessoryId: undefined,
    pricePerHour: '',
    validFrom: toISODate(new Date()),
    validTo: '',
  }
  showForm.value = true
}

function openEdit(p: any) {
  editing.value = p
  form.value = {
    name: p.name,
    category: p.category,
    accessoryId: p.accessoryId,
    pricePerHour: p.pricePerHour,
    validFrom: p.validFrom,
    validTo: p.validTo || '',
  }
  showForm.value = true
}

async function handleSave() {
  submitting.value = true
  try {
    const body = {
      ...form.value,
      validTo: form.value.validTo || undefined,
      accessoryId: form.value.category === 'accessory' ? form.value.accessoryId : undefined,
    }
    if (editing.value) {
      await $fetch(`/api/pricing/${editing.value.id}`, { method: 'PATCH', body })
      toast.add({ title: 'Preis aktualisiert', color: 'success' })
    } else {
      await $fetch('/api/pricing', { method: 'POST', body })
      toast.add({ title: 'Preis erstellt', color: 'success' })
    }
    showForm.value = false
    refresh()
  } catch (e: any) {
    toast.add({ title: 'Fehler', description: e.data?.message, color: 'error' })
  } finally {
    submitting.value = false
  }
}

function categoryLabel(cat: string) {
  return categoryOptions.find(o => o.value === cat)?.label || cat
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Preise verwalten</h1>
      <UButton icon="i-lucide-plus" label="Neuer Preis" @click="openCreate" />
    </div>

    <UCard>
      <div v-if="pricing && pricing.length > 0" class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-800">
              <th class="text-left py-2 px-3 font-medium text-gray-500">Name</th>
              <th class="text-left py-2 px-3 font-medium text-gray-500">Kategorie</th>
              <th class="text-left py-2 px-3 font-medium text-gray-500">Preis/Stunde</th>
              <th class="text-left py-2 px-3 font-medium text-gray-500">Gültig ab</th>
              <th class="text-left py-2 px-3 font-medium text-gray-500">Gültig bis</th>
              <th class="text-left py-2 px-3 font-medium text-gray-500">Aktiv</th>
              <th class="py-2 px-3"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in pricing" :key="p.id" class="border-b border-gray-100 dark:border-gray-800/50">
              <td class="py-2 px-3 font-medium">{{ p.name }}</td>
              <td class="py-2 px-3">{{ categoryLabel(p.category) }}</td>
              <td class="py-2 px-3">{{ formatCurrency(p.pricePerHour) }}</td>
              <td class="py-2 px-3">{{ formatDateDE(p.validFrom) }}</td>
              <td class="py-2 px-3">{{ p.validTo ? formatDateDE(p.validTo) : 'Unbefristet' }}</td>
              <td class="py-2 px-3">
                <UBadge :color="p.isActive ? 'success' : 'neutral'" variant="subtle" size="xs">
                  {{ p.isActive ? 'Ja' : 'Nein' }}
                </UBadge>
              </td>
              <td class="py-2 px-3">
                <UButton variant="ghost" icon="i-lucide-pencil" size="xs" @click="openEdit(p)" />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="text-center py-8 text-gray-400">Keine Preisregeln vorhanden</div>
    </UCard>

    <UModal v-model:open="showForm">
      <template #header>
        <span>{{ editing ? 'Preis bearbeiten' : 'Neuer Preis' }}</span>
      </template>
      <form class="space-y-4 p-4" @submit.prevent="handleSave">
        <UFormField label="Name">
          <UInput v-model="form.name" placeholder="z.B. Platzgebühr Mitglied" class="w-full" />
        </UFormField>
        <UFormField label="Kategorie">
          <USelect v-model="form.category" :items="categoryOptions" value-key="value" class="w-full" />
        </UFormField>
        <UFormField v-if="form.category === 'accessory'" label="Zubehör">
          <USelect v-model="form.accessoryId" :items="accessoryOptions" value-key="value" placeholder="Zubehör wählen" class="w-full" />
        </UFormField>
        <UFormField label="Preis pro Stunde (EUR)">
          <UInput v-model="form.pricePerHour" placeholder="10.00" class="w-full" />
        </UFormField>
        <div class="grid grid-cols-2 gap-4">
          <UFormField label="Gültig ab">
            <UInput v-model="form.validFrom" type="date" class="w-full" />
          </UFormField>
          <UFormField label="Gültig bis">
            <UInput v-model="form.validTo" type="date" placeholder="Unbefristet" class="w-full" />
          </UFormField>
        </div>
        <div class="flex gap-2 justify-end">
          <UButton variant="ghost" label="Abbrechen" @click="showForm = false" />
          <UButton type="submit" :label="editing ? 'Speichern' : 'Erstellen'" :loading="submitting" />
        </div>
      </form>
    </UModal>
  </div>
</template>
