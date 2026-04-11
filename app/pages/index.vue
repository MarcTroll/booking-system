<template>
  <div>
    <div class="mb-4 flex items-center justify-between">
      <h1 class="text-2xl font-bold">Platzbuchung</h1>
      <UButton
        to="/bookings/new"
        icon="i-lucide-plus"
        label="Neue Buchung"
        class="sm:hidden"
        size="sm"
      />
    </div>
    <BookingCalendar />
  </div>
</template>
