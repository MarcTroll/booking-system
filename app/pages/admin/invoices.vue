<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const toast = useToast()
const statusFilter = ref('')

const queryParams = computed(() => {
  const params: Record<string, string> = { limit: '50' }
  if (statusFilter.value) params.status = statusFilter.value
  return params
})

const { data: invoices, refresh } = useFetch('/api/invoices', {
  query: queryParams,
  watch: [queryParams],
})

async function updateStatus(id: number, status: 'paid' | 'cancelled') {
  try {
    await $fetch(`/api/invoices/${id}`, { method: 'PATCH', body: { status } })
    toast.add({ title: status === 'paid' ? 'Als bezahlt markiert' : 'Rechnung storniert', color: 'success' })
    refresh()
  } catch (e: any) {
    toast.add({ title: 'Fehler', description: e.data?.message, color: 'error' })
  }
}
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Rechnungen</h1>
      <USelect
        v-model="statusFilter"
        :items="[
          { value: '', label: 'Alle' },
          { value: 'open', label: 'Offen' },
          { value: 'paid', label: 'Bezahlt' },
          { value: 'cancelled', label: 'Storniert' },
        ]"
        value-key="value"
        size="sm"
      />
    </div>

    <UCard>
      <div v-if="invoices && invoices.length > 0" class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-gray-200 dark:border-gray-800">
              <th class="text-left py-2 px-3 font-medium text-gray-500">Nr.</th>
              <th class="text-left py-2 px-3 font-medium text-gray-500">Buchung</th>
              <th class="text-left py-2 px-3 font-medium text-gray-500">Ausgestellt an</th>
              <th class="text-left py-2 px-3 font-medium text-gray-500">Betrag</th>
              <th class="text-left py-2 px-3 font-medium text-gray-500">Status</th>
              <th class="py-2 px-3"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="inv in invoices" :key="inv.id" class="border-b border-gray-100 dark:border-gray-800/50">
              <td class="py-2 px-3 font-mono text-xs">{{ inv.invoiceNumber }}</td>
              <td class="py-2 px-3">
                {{ inv.booking ? `${formatDateDE(inv.booking.date)} ${inv.booking.startTime?.slice(0, 5)}` : '-' }}
                <span v-if="inv.booking?.court" class="text-gray-400"> &middot; {{ inv.booking.court.name }}</span>
              </td>
              <td class="py-2 px-3">
                {{ inv.issuedToProfile ? `${inv.issuedToProfile.firstName} ${inv.issuedToProfile.lastName}` : inv.issuedToGuestName || '-' }}
              </td>
              <td class="py-2 px-3 font-medium">{{ formatCurrency(inv.totalAmount) }}</td>
              <td class="py-2 px-3"><InvoiceStatusBadge :status="inv.status" /></td>
              <td class="py-2 px-3">
                <div class="flex gap-1">
                  <UButton
                    v-if="inv.status === 'open'"
                    variant="ghost"
                    color="success"
                    icon="i-lucide-check"
                    size="xs"
                    title="Als bezahlt markieren"
                    @click="updateStatus(inv.id, 'paid')"
                  />
                  <UButton
                    v-if="inv.status === 'open'"
                    variant="ghost"
                    color="error"
                    icon="i-lucide-x"
                    size="xs"
                    title="Stornieren"
                    @click="updateStatus(inv.id, 'cancelled')"
                  />
                  <UButton :to="`/admin/invoices/${inv.id}`" variant="ghost" icon="i-lucide-eye" size="xs" />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="text-center py-8 text-gray-400">Keine Rechnungen gefunden</div>
    </UCard>
  </div>
</template>
