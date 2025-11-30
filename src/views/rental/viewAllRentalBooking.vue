<script setup lang="ts">
import type { ColumnDef } from '@tanstack/vue-table'
import { h, resolveComponent, onMounted, ref, computed } from 'vue'
import { useRentalBookingStore } from '@/stores/rentalBooking/rentalbooking.store'
import VDataTable from '@/components/common/VDataTable.vue'
import VButton from '@/components/common/VButton.vue'
import type { RentalBooking } from '@/interfaces/rentalBooking.interface'

const bookingStore = useRentalBookingStore()

const searchQuery = ref('')
const selectedStatus = ref('')

onMounted(async () => {
  await bookingStore.fetchBookings()
})

const bookingStatuses = computed(() => {
  const statuses = bookingStore.bookings.map((b) => b.status)
  return [...new Set(statuses)]
})

const filteredBookings = computed(() => {
  const keyword = searchQuery.value.toLowerCase()
  return bookingStore.bookings.filter((b) => {
    const matchesSearch = Object.values(b).some(
      (v) => typeof v === 'string' && v.toLowerCase().includes(keyword),
    )
    const matchesStatus = selectedStatus.value === '' || b.status === selectedStatus.value
    return matchesSearch && matchesStatus
  })
})

function formatDate(dateString: string | undefined) {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return (
    date.toLocaleString('id-ID', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }) + ' WIB'
  )
}

const columns: ColumnDef<RentalBooking>[] = [
  {
    id: 'no',
    header: 'No',
    enableSorting: true,
    cell: (info) => info.row.index + 1,
  },
  {
    accessorKey: 'id',
    header: 'ID',
    enableSorting: true,
    sortingFn: 'basic',
    cell: (info) => String(info.getValue() ?? '-'),
  },
  {
    accessorKey: 'vehicleId',
    header: 'Vehicle ID',
    enableSorting: true,
    sortingFn: 'basic',
    cell: (info) => String(info.getValue() ?? '-'),
  },
  {
    accessorKey: 'pickUpLocation',
    header: 'Pick-Up Location',
    enableSorting: true,
    cell: (info) => String(info.getValue() ?? '-'),
  },
  {
    accessorKey: 'dropOffLocation',
    header: 'Drop-Off Location',
    enableSorting: true,
    cell: (info) => String(info.getValue() ?? '-'),
  },

  {
    id: 'pickUpTime',
    header: 'Pick Up Time',
    accessorFn: (row) => (row.pickUpTime ? new Date(row.pickUpTime).getTime() : 0),
    enableSorting: true,
    sortingFn: 'basic',
    cell: (info) => formatDate(info.row.original.pickUpTime),
  },

  // Drop off time – juga sort by timestamp
  {
    id: 'dropOffTime',
    header: 'Drop Off Time',
    accessorFn: (row) => (row.dropOffTime ? new Date(row.dropOffTime).getTime() : 0),
    enableSorting: true,
    sortingFn: 'basic',
    cell: (info) => formatDate(info.row.original.dropOffTime),
  },

  {
    accessorKey: 'status',
    header: 'Status',
    enableSorting: true,
    cell: (info) => {
      const v = String(info.getValue() ?? '-')
      return h(
        'span',
        {
          class:
            v === 'Confirmed'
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
    id: 'totalPrice',
    header: 'Total Price',
    accessorFn: (row) => row.totalPrice ?? 0,
    enableSorting: true,
    sortingFn: 'basic',
    cell: (info) => {
      const value = Number(info.getValue() ?? 0)
      return `Rp ${value.toLocaleString('id-ID', {
        minimumFractionDigits: 2,
      })}`
    },
  },

  {
    id: 'actions',
    header: 'Action',
    enableSorting: false,
    cell: (info) => {
      const RouterLink = resolveComponent('RouterLink')
      const booking = info.row.original
      if (!booking?.id) return '-'
      return h(
        RouterLink,
        { to: `/bookings/${booking.id}` },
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
          <RouterLink to="/bookings" class="text-[#82B2C0] hover:text-[#82B2C0] font-medium"
            >Bookings</RouterLink
          >
          <RouterLink to="/maintenance" class="text-gray-600 hover:underline font-medium"
            >Maintenance</RouterLink
          >
        </div>
      </div>
    </nav>

    <div class="w-full max-w-6xl bg-white shadow-lg rounded-lg border border-gray-200 p-6">
      <div class="flex justify-between mb-4 flex-wrap gap-3">
        <RouterLink to="/bookings/create">
          <VButton
            class="bg-[#82B2C0] hover:opacity-90 text-white font-medium px-4 py-2 rounded-md"
          >
            Add New Booking
          </VButton>
        </RouterLink>

        <RouterLink to="/bookings/chart">
          <VButton
            class="bg-[#82B2C0] hover:opacity-90 text-white font-medium px-4 py-2 rounded-md"
          >
            Statistics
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
          <option v-for="status in bookingStatuses" :key="status" :value="status">
            {{ status }}
          </option>
        </select>
      </div>

      <h1 class="text-2xl font-bold text-gray-800 mb-6">Rental Booking List</h1>

      <VDataTable
        v-if="filteredBookings.length"
        :columns="columns"
        :data="filteredBookings"
        class="w-full border rounded-md text-sm"
      />

      <p v-else class="text-gray-500">No bookings available.</p>
    </div>
  </main>
</template>
