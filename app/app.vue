<template>
  <UApp>
    <header class="border-b border-default">
      <UContainer class="flex h-14 items-center justify-between">
        <NuxtLink to="/" class="font-semibold">🎮 Backlog Manager</NuxtLink>
        <nav class="flex items-center gap-1">
          <UButton to="/" variant="ghost" color="neutral" label="Dashboard" />
          <UButton to="/games" variant="ghost" color="neutral" label="Games" />
          <UColorModeButton />
        </nav>
      </UContainer>
    </header>
    <UContainer class="py-6">
      <NuxtPage />
    </UContainer>
  </UApp>
</template>
