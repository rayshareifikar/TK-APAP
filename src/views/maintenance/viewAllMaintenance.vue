<script setup lang="ts">
import { ref, onMounted, computed, h, resolveComponent } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import VDataTable from '@/components/common/VDataTable.vue'
import VButton from '@/components/common/VButton.vue'

import type { MaintenanceRecordResponse } from '@/interfaces/maintenanceRecord.interface'
import { useMaintenanceStore } from '@/stores/MaintenanceRecord/maintenance.store'

const maintenanceStore = useMaintenanceStore()

const searchQuery = ref('')
const selectedStatus = ref('')

onMounted(async () => {
  await maintenanceStore.fetchAll()
})

// unique status list
const recordStatuses = computed(() => {
  const s = maintenanceStore.records.map((r) => r.status ?? '')
  return [...new Set(s)]
})

// search + filter
const filteredRecords = computed(() => {
  const keyword = searchQuery.value.toLowerCase()

  return maintenanceStore.records.filter((r) => {
    const matchesSearch = Object.values(r).some(
      (v) => typeof v === 'string' && v.toLowerCase().includes(keyword),
    )

    const matchesStatus = selectedStatus.value === '' || r.status === selectedStatus.value

    return matchesSearch && matchesStatus
  })
})

function formatDate(date: string | undefined) {
  if (!date) return '-'
  const d = new Date(date)
  return (
    d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }) +
    ' ' +
    d.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    }) +
    ' WIB'
  )
}

const columns: ColumnDef<MaintenanceRecordResponse>[] = [
  {
    id: 'no',
    header: 'No',
    cell: (info) => info.row.index + 1,
  },
  {
    accessorKey: 'id',
    header: 'ID',
    cell: (info) => String(info.getValue() ?? '-'),
  },
  {
    accessorKey: 'vehicleId',
    header: 'Vehicle ID',
    cell: (info) => String(info.getValue() ?? '-'),
  },
  {
    id: 'serviceDate',
    header: 'Service Date',
    accessorFn: (row) => new Date(row.serviceDate).getTime(),
    cell: (info) => formatDate(info.row.original.serviceDate),
  },
  {
    accessorKey: 'cost',
    header: 'Cost',
    cell: (info) => {
      const value = Number(info.getValue() ?? 0)
      return `Rp ${value.toLocaleString('id-ID')}`
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: (info) => {
      const v = String(info.getValue() ?? '-')
      return h(
        'span',
        {
          class:
            v === 'Completed'
              ? 'text-green-600 font-medium'
              : v === 'Pending'
                ? 'text-yellow-500 font-medium'
                : 'text-red-500 font-medium',
        },
        v,
      )
    },
  },
  {
    accessorKey: 'description',
    header: 'Description',
    cell: (info) => String(info.getValue() ?? '-'),
  },
  {
    id: 'actions',
    header: 'Action',
    cell: (info) => {
      const RouterLink = resolveComponent('RouterLink')
      const record = info.row.original

      return h(
        RouterLink,
        { to: `/maintenance/${record.id}` },
        {
          default: () =>
            h(
              VButton,
              {
                class:
                  'bg-green-600 hover:bg-green-700 text-white rounded-md px-4 py-1 font-medium',
              },
              { default: () => 'Detail' },
            ),
        },
      )
    },
  },
]
</script>

<template>
  <main class="min-h-screen bg-[#fdfdfd] flex flex-col items-center p-10 pt-24 px-6">
    <nav
      class="fixed top-0 left-0 w-full z-50 bg-[#F9F5F2] shadow-[0_2px_6px_rgba(0,0,0,0.1)] border-b border-[#E5D6CE]"
    >
      <div class="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
        <h1 class="text-2xl font-bold text-[#82B2C0]">
          <RouterLink to="/">Vehicle Rental App</RouterLink>
        </h1>
        <div class="space-x-6">
          <RouterLink to="/vehicles" class="text-gray-600 font-medium hover:underline"
            >Vehicles</RouterLink
          >
          <RouterLink to="/bookings" class="text-gray-600 hover:underline font-medium"
            >Bookings</RouterLink
          >
          <RouterLink to="/maintenance" class="text-[#82B2C0] hover:text-[#82B2C0] font-medium"
            >Maintenance</RouterLink
          >
        </div>
      </div>
    </nav>

    <div class="w-full max-w-6xl bg-white shadow-lg rounded-lg border border-gray-200 p-6">
      <div class="flex justify-between mb-4 flex-wrap gap-3">
        <RouterLink to="/maintenance/create">
          <VButton
            class="bg-[#82B2C0] hover:opacity-90 text-white font-medium px-4 py-2 rounded-md"
          >
            Add New Record
          </VButton>
        </RouterLink>
      </div>

      <div class="flex flex-col md:flex-row gap-3 mb-6 justify-between">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search..."
          class="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[#82B2C0]"
        />

        <select
          v-model="selectedStatus"
          class="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#82B2C0]"
        >
          <option value="">All Status</option>
          <option v-for="s in recordStatuses" :key="s" :value="s">{{ s }}</option>
        </select>
      </div>

      <h1 class="text-2xl font-bold text-gray-800 mb-6">Maintenance Record List</h1>

      <VDataTable
        v-if="filteredRecords.length"
        :columns="columns"
        :data="filteredRecords"
        class="w-full border rounded-md text-sm"
      />

      <p v-else class="text-gray-500">No maintenance records available.</p>
    </div>
  </main>
</template>
