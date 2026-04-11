<template>
  <div class="min-h-screen bg-gray-50 dark:bg-gray-950">
    <LayoutAppHeader />
    <div class="flex">
      <LayoutAppSidebar />
      <main class="flex-1 p-4 sm:p-6 max-w-7xl mx-auto w-full">
        <slot />
      </main>
    </div>
  </div>
</template>
