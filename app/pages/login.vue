<script setup lang="ts">
definePageMeta({
  layout: 'login'
})

const password = ref('')
const error = ref('')
const loading = ref(false)

const login = async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await $fetch('/api/auth/login', {
      method: 'POST',
      body: { password: password.value }
    })
    if (res.ok) {
      await navigateTo('/')
    }
  } catch (e: any) {
    error.value = e.data?.statusMessage || 'Login failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="w-full">
    <div class="text-center mb-6">
      <div class="text-5xl mb-4 text-blue-500">
        <i class="fas fa-gamepad"></i>
      </div>
      <h1 class="text-4xl font-bold text-gray-900 dark:text-white mb-2">GameStats</h1>
      <p class="text-lg text-gray-600 dark:text-gray-400">Track Your Game Library</p>
    </div>

    <UCard class="shadow-xl border-0 bg-white dark:bg-slate-800 p-0 w-full sm:w-96 mx-auto">
      <form @submit.prevent="login" class="space-y-5 px-6 py-5 flex flex-col items-center">
        <div class="w-full">
          <label class="block text-sm font-semibold text-gray-800 dark:text-gray-100 mb-3 ml-1">Password</label>
          <div class="relative">
            <div class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
              </svg>
            </div>
            <input
              v-model="password"
              type="password"
              placeholder="Enter your password"
              :disabled="loading"
              @keyup.enter="login"
              autofocus
              class="w-full pl-12 pr-4 py-3 text-lg border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 dark:bg-slate-700 dark:text-white transition"
            />
          </div>
        </div>

        <UAlert v-if="error" color="error" icon="i-heroicons-exclamation-triangle" :title="error" class="text-sm w-full" />

        <UButton
          type="submit"
          block
          size="lg"
          :loading="loading"
          class="font-bold text-base py-3"
        >
          <span v-if="!loading">Sign In</span>
          <span v-else>Signing in...</span>
        </UButton>
      </form>
    </UCard>
  </div>
</template>
