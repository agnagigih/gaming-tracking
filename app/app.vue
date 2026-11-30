<script setup lang="ts">
useHead({
  link: [
    {
      rel: 'stylesheet',
      href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css'
    }
  ]
})

const route = useRoute()
const isLoginPage = computed(() => route.path === '/login')

const logout = async () => {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await navigateTo('/login')
}
</script>

<template>
  <UApp>
    <header v-if="!isLoginPage" class="border-b border-default">
      <UContainer class="flex h-14 items-center justify-between">
        <NuxtLink to="/" class="font-semibold">📊 GameStats</NuxtLink>
        <nav class="flex items-center gap-1">
          <UButton to="/" variant="ghost" color="neutral" label="Dashboard" />
          <UButton to="/games" variant="ghost" color="neutral" label="Games" />
          <UColorModeButton />
          <UButton @click="logout" variant="ghost" color="gray" label="Logout" />
        </nav>
      </UContainer>
    </header>
    <UContainer v-if="!isLoginPage" class="py-6">
      <NuxtPage />
    </UContainer>
    <NuxtPage v-else />
  </UApp>
</template>
