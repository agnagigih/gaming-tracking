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

import { STATUSES, costPerHour, type Game, type GameInput, type Status } from '~~/shared/types'

const { games, status: loading, error, create, update, remove } = useGames()
const money = useMoney()
const toast = useToast()

const filter = ref<Status | 'all'>('all')
const search = ref('')
const sortBy = ref<'title' | 'status' | 'price' | 'hours' | 'cph' | 'purchaseDate'>('purchaseDate')
const sortDir = ref<'asc' | 'desc'>('desc')
const perPage = ref(10)
const page = ref(1)
const filterItems = [{ label: 'All', value: 'all' }, ...STATUSES.map(v => ({ label: v, value: v }))]
const statusItems = STATUSES.map(v => ({ label: v, value: v }))
const color = { Owned: 'neutral', Wishlist: 'info', Playing: 'warning', Completed: 'success' } as const

function toggleSort(col: typeof sortBy.value) {
  if (sortBy.value === col) sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  else { sortBy.value = col; sortDir.value = 'asc' }
}

const allRows = computed(() => {
  const filtered = games.value.filter(g => (filter.value === 'all' || g.status === filter.value) && g.title.toLowerCase().includes(search.value.toLowerCase()))
  return filtered.sort((a, b) => {
    let aVal: any = a[sortBy.value]
    let bVal: any = b[sortBy.value]
    if (sortBy.value === 'cph') { aVal = costPerHour(a); bVal = costPerHour(b) }
    if (aVal == null) aVal = sortBy.value === 'title' ? '' : 0
    if (bVal == null) bVal = sortBy.value === 'title' ? '' : 0
    const cmp = typeof aVal === 'string' ? aVal.localeCompare(bVal) : aVal - bVal
    return sortDir.value === 'asc' ? cmp : -cmp
  })
})

const totalPages = computed(() => Math.ceil(allRows.value.length / perPage.value))

const rows = computed(() => {
  page.value = Math.min(page.value, Math.max(1, totalPages.value))
  const start = (page.value - 1) * perPage.value
  return allRows.value.slice(start, start + perPage.value)
})

const blank = (): GameInput => ({ title: '', platform: '', status: 'Owned', price: 0, hours: 0, purchaseDate: new Date().toISOString().split('T')[0], notes: '' })
const open = ref(false)
const editingId = ref<string | null>(null)
const form = ref<GameInput>(blank())
const saving = ref(false)

function openNew() { editingId.value = null; form.value = blank(); open.value = true }
function openEdit(g: Game) {
  const { id, addedAt, ...input } = g
  editingId.value = id
  form.value = { ...input }
  open.value = true
}

async function save() {
  saving.value = true
  try {
    editingId.value ? await update(editingId.value, form.value) : await create(form.value)
    open.value = false
  } catch (e: any) {
    toast.add({ title: 'Save failed', description: e.statusMessage || e.message, color: 'error' })
  } finally {
    saving.value = false
  }
}

async function del(g: Game) {
  if (!confirm(`Delete "${g.title}"?`)) return
  try { await remove(g.id) } catch (e: any) {
    toast.add({ title: 'Delete failed', description: e.statusMessage || e.message, color: 'error' })
  }
}
</script>

<template>
  <div class="space-y-4">
    <UAlert v-if="error" color="error" title="Couldn't load games" :description="error.statusMessage || error.message" />

    <div class="flex flex-wrap items-center gap-2">
      <UInput v-model="search" placeholder="Search…" icon="i-lucide-search" class="w-56" />
      <USelect v-model="filter" :items="filterItems" class="w-36" />
      <UButton class="ml-auto" icon="i-lucide-plus" label="Add game" @click="openNew" />
    </div>

    <div class="overflow-x-auto rounded-lg border border-default">
      <table class="w-full text-sm">
        <thead class="bg-elevated text-left text-muted">
          <tr>
            <th class="p-3 cursor-pointer hover:text-foreground" @click="toggleSort('title')">Title <span v-if="sortBy === 'title'">{{ sortDir === 'asc' ? '↑' : '↓' }}</span></th>
            <th class="p-3 cursor-pointer hover:text-foreground" @click="toggleSort('status')">Status <span v-if="sortBy === 'status'">{{ sortDir === 'asc' ? '↑' : '↓' }}</span></th>
            <th class="p-3 text-right cursor-pointer hover:text-foreground" @click="toggleSort('price')">Price <span v-if="sortBy === 'price'">{{ sortDir === 'asc' ? '↑' : '↓' }}</span></th>
            <th class="p-3 text-right cursor-pointer hover:text-foreground" @click="toggleSort('hours')">Hours <span v-if="sortBy === 'hours'">{{ sortDir === 'asc' ? '↑' : '↓' }}</span></th>
            <th class="p-3 text-right cursor-pointer hover:text-foreground" @click="toggleSort('cph')">Cost/hr <span v-if="sortBy === 'cph'">{{ sortDir === 'asc' ? '↑' : '↓' }}</span></th>
            <th class="p-3 text-right cursor-pointer hover:text-foreground" @click="toggleSort('purchaseDate')">Purchase date <span v-if="sortBy === 'purchaseDate'">{{ sortDir === 'asc' ? '↑' : '↓' }}</span></th>
            <th class="p-3" />
          </tr>
        </thead>
        <tbody class="divide-y divide-default">
          <tr v-if="loading === 'pending'"><td colspan="7" class="p-6 text-center text-muted">Loading…</td></tr>
          <tr v-else-if="!rows.length"><td colspan="7" class="p-6 text-center text-muted">No games yet.</td></tr>
          <tr v-for="g in rows" :key="g.id">
            <td class="p-3">
              <div class="font-medium">{{ g.title }}</div>
              <div class="text-xs text-muted">{{ g.platform }}</div>
            </td>
            <td class="p-3"><UBadge :color="color[g.status]" variant="subtle" :label="g.status" /></td>
            <td class="p-3 text-right">{{ money(g.price) }}</td>
            <td class="p-3 text-right">{{ g.hours }}</td>
            <td class="p-3 text-right">{{ money(costPerHour(g)) }}</td>
            <td class="p-3 text-right text-sm">{{ new Date(g.purchaseDate).toLocaleDateString() }}</td>
            <td class="p-3 text-right whitespace-nowrap">
              <UButton icon="i-lucide-pencil" variant="ghost" color="neutral" aria-label="Edit" @click="openEdit(g)" />
              <UButton icon="i-lucide-trash-2" variant="ghost" color="error" aria-label="Delete" @click="del(g)" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="flex flex-wrap items-center justify-between gap-4">
      <div class="flex items-center gap-2">
        <span class="text-sm text-muted">Per page:</span>
        <USelect v-model.number="perPage" :items="[{ label: '5', value: 5 }, { label: '10', value: 10 }, { label: '25', value: 25 }, { label: '50', value: 50 }]" class="w-20" />
        <span class="text-sm text-muted">{{ allRows.length }} total</span>
      </div>
      <div class="flex items-center gap-2">
        <UButton icon="i-lucide-chevron-left" variant="ghost" :disabled="page === 1" @click="page--" />
        <span class="text-sm text-muted">Page {{ page }} of {{ totalPages }}</span>
        <UButton icon="i-lucide-chevron-right" variant="ghost" :disabled="page === totalPages" @click="page++" />
      </div>
    </div>

    <UModal v-model:open="open" :title="editingId ? 'Edit game' : 'Add game'">
      <template #body>
        <form id="game-form" class="grid grid-cols-2 gap-4" @submit.prevent="save">
          <UFormField label="Title" required class="col-span-2"><UInput v-model="form.title" required class="w-full" /></UFormField>
          <UFormField label="Platform"><UInput v-model="form.platform" class="w-full" /></UFormField>
          <UFormField label="Status"><USelect v-model="form.status" :items="statusItems" class="w-full" /></UFormField>
          <UFormField label="Price"><UInput v-model.number="form.price" type="number" min="0" step="0.01" class="w-full" /></UFormField>
          <UFormField label="Hours played"><UInput v-model.number="form.hours" type="number" min="0" step="0.1" class="w-full" /></UFormField>
          <UFormField label="Purchase date"><UInput v-model="form.purchaseDate" type="date" class="w-full" /></UFormField>
          <UFormField label="Notes" class="col-span-2"><UTextarea v-model="form.notes" class="w-full" /></UFormField>
        </form>
      </template>
      <template #footer>
        <UButton variant="ghost" color="neutral" label="Cancel" @click="open = false" />
        <UButton type="submit" form="game-form" :loading="saving" label="Save" />
      </template>
    </UModal>
  </div>
</template>
