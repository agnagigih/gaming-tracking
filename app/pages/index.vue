<script setup lang="ts">
definePageMeta({
  middleware: (to) => {
    if (process.client) {
      const auth = useCookie('auth')
      if (!auth.value) {
        return navigateTo('/login')
      }
    }
  }
})

import { costPerHour, summarize } from '~~/shared/types'

const { games, error } = useGames()
const money = useMoney()
const s = computed(() => summarize(games.value))

const stats = computed(() => [
  { label: 'Games owned', value: String(s.value.ownedCount) },
  { label: 'Total spent', value: money(s.value.spent) },
  { label: 'Hours played', value: s.value.hours.toFixed(1) },
  { label: 'Avg cost / hour', value: money(s.value.avgCostPerHour) },
  { label: 'Completion rate', value: `${(s.value.completionRate * 100).toFixed(0)}%` }
])

const isDark = computed(() => {
  const pref = useColorMode().preference
  if (pref === 'dark') return true
  if (pref === 'light') return false
  if (process.client) return window.matchMedia('(prefers-color-scheme: dark)').matches
  return false
})

const statusChart = computed(() => ({
  color: ['#2563eb', '#dc2626', '#16a34a', '#7c3aed'],
  tooltip: { trigger: 'item' },
  legend: { bottom: 0, textStyle: { color: isDark.value ? '#f3f4f6' : '#111827' } },
  series: [{
    type: 'pie',
    radius: ['45%', '70%'],
    data: [
      { name: 'Backlog', value: s.value.backlogCount },
      { name: 'Playing', value: s.value.playingCount },
      { name: 'Completed', value: s.value.completedCount },
      { name: 'Wishlist', value: s.value.wishlistCount }
    ],
    label: { color: isDark.value ? '#fff' : '#000' }
  }]
}))

// Best-value games first (lowest cost per hour), top 10
const cphChart = computed(() => {
  const truncate = (s: string, n = 20) => s.length > n ? s.slice(0, n) + '…' : s
  const rows = games.value
    .filter(g => g.status !== 'Wishlist' && g.hours > 0)
    .map(g => ({ title: g.title, cph: costPerHour(g)! }))
    .sort((a, b) => a.cph - b.cph)
    .slice(0, 10)
  return {
    color: ['#2563eb'],
    tooltip: { trigger: 'axis' },
    grid: { left: 8, right: 16, top: 16, bottom: 8, containLabel: true },
    xAxis: { type: 'value', axisLabel: { color: isDark.value ? '#f3f4f6' : '#111827' } },
    yAxis: { type: 'category', inverse: true, data: rows.map(r => truncate(r.title)), axisLabel: { color: isDark.value ? '#f3f4f6' : '#111827' } },
    series: [{ type: 'bar', data: rows.map(r => +r.cph.toFixed(2)) }]
  }
})
</script>

<template>
  <div class="space-y-6">
    <UAlert v-if="error" color="error" title="Couldn't load games" :description="error.statusMessage || error.message" />

    <div class="grid grid-cols-2 gap-4 md:grid-cols-5">
      <UCard v-for="st in stats" :key="st.label">
        <p class="text-sm text-muted">{{ st.label }}</p>
        <p class="mt-1 text-2xl font-semibold">{{ st.value }}</p>
      </UCard>
    </div>

    <div class="grid gap-4 md:grid-cols-2">
      <UCard>
        <template #header>Library by status</template>
        <EChart :option="statusChart" />
      </UCard>
      <UCard>
        <template #header>Cost per hour (best value, top 10)</template>
        <EChart :option="cphChart" />
      </UCard>
    </div>
  </div>
</template>
