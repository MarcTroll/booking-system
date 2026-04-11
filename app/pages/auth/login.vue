<script setup lang="ts">
definePageMeta({ layout: false, auth: false })

const { login } = useOidcAuth()
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4">
    <UCard class="w-full max-w-sm">
      <div class="text-center space-y-4">
        <div class="flex justify-center">
          <IconCircle class="w-12 h-12 text-primary" />
        </div>
        <h1 class="text-xl font-bold">Tennisplatz-Buchung</h1>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          Melde dich an, um Plätze zu buchen und deine Buchungen zu verwalten.
        </p>
        <UButton
          label="Anmelden"
          icon="i-lucide-log-in"
          block
          size="lg"
          @click="login('zitadel')"
        />
      </div>
    </UCard>
  </div>
</template>
