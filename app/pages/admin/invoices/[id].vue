<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const route = useRoute()
const router = useRouter()
const toast = useToast()
const invoiceId = Number(route.params.id)

const { data: invoice, refresh } = useFetch(`/api/invoices/${invoiceId}`)

async function updateStatus(status: 'paid' | 'cancelled') {
  try {
    await $fetch(`/api/invoices/${invoiceId}`, { method: 'PATCH', body: { status } })
    toast.add({ title: 'Status aktualisiert', color: 'success' })
    refresh()
  } catch (e: any) {
    toast.add({ title: 'Fehler', description: e.data?.message, color: 'error' })
  }
}
</script>

<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <UButton variant="link" icon="i-lucide-arrow-left" label="Zurück" @click="router.back()" />

    <div v-if="invoice">
      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h1 class="text-xl font-bold">Rechnung {{ invoice.invoiceNumber }}</h1>
            <InvoiceStatusBadge :status="invoice.status" />
          </div>
        </template>

        <div class="space-y-6">
          <!-- Meta -->
          <div class="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span class="text-gray-500">Ausgestellt an</span>
              <p class="font-medium">
                {{ invoice.issuedToProfile
                  ? `${invoice.issuedToProfile.firstName} ${invoice.issuedToProfile.lastName}`
                  : invoice.issuedToGuestName || '-' }}
              </p>
            </div>
            <div>
              <span class="text-gray-500">Ausgestellt am</span>
              <p class="font-medium">{{ formatDateDE(invoice.issuedAt) }}</p>
            </div>
            <div v-if="invoice.booking">
              <span class="text-gray-500">Buchung</span>
              <p class="font-medium">
                {{ formatDateDE(invoice.booking.date) }} {{ invoice.booking.startTime?.slice(0, 5) }}&ndash;{{ invoice.booking.endTime?.slice(0, 5) }}
              </p>
            </div>
            <div v-if="invoice.paidAt">
              <span class="text-gray-500">Bezahlt am</span>
              <p class="font-medium">{{ formatDateDE(invoice.paidAt) }}</p>
            </div>
          </div>

          <USeparator />

          <!-- Line items -->
          <div>
            <h3 class="text-sm font-medium mb-3">Positionen</h3>
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b border-gray-200 dark:border-gray-800">
                  <th class="text-left py-1 font-medium text-gray-500">Beschreibung</th>
                  <th class="text-right py-1 font-medium text-gray-500">Menge</th>
                  <th class="text-right py-1 font-medium text-gray-500">Einzelpreis</th>
                  <th class="text-right py-1 font-medium text-gray-500">Gesamt</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in invoice.lineItems" :key="item.id" class="border-b border-gray-100 dark:border-gray-800/50">
                  <td class="py-2">{{ item.description }}</td>
                  <td class="py-2 text-right">{{ item.quantity }}</td>
                  <td class="py-2 text-right">{{ formatCurrency(item.unitPrice) }}</td>
                  <td class="py-2 text-right font-medium">{{ formatCurrency(item.totalPrice) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr class="border-t-2 border-gray-300 dark:border-gray-600">
                  <td colspan="3" class="py-2 font-bold text-right">Gesamt</td>
                  <td class="py-2 text-right font-bold text-lg">{{ formatCurrency(invoice.totalAmount) }}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- Actions -->
          <div v-if="invoice.status === 'open'" class="flex gap-2 pt-4">
            <UButton
              color="success"
              icon="i-lucide-check"
              label="Als bezahlt markieren"
              @click="updateStatus('paid')"
            />
            <UButton
              variant="soft"
              color="error"
              icon="i-lucide-x"
              label="Stornieren"
              @click="updateStatus('cancelled')"
            />
          </div>
        </div>
      </UCard>
    </div>
  </div>
</template>
