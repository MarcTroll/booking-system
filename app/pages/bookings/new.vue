<script setup lang="ts">
const route = useRoute()

const initialCourtId = route.query.courtId ? Number(route.query.courtId) : undefined
const initialDate = route.query.date as string | undefined
const initialStartTime = route.query.startTime as string | undefined
</script>

<template>
  <div class="max-w-2xl mx-auto">
    <h1 class="text-2xl font-bold mb-6">Neue Buchung</h1>
    <UCard>
      <BookingForm
        :initial-court-id="initialCourtId"
        :initial-date="initialDate"
        :initial-start-time="initialStartTime"
      />
    </UCard>
  </div>
</template>
