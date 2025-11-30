<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { rentalBookingService } from '@/services/rentalBooking.service'
import { rentalAddOnService } from '@/services/rentalAddOn.service'
import type { RentalBookingResponse } from '@/interfaces/rentalBooking.interface'
import type { RentalAddOn } from '@/interfaces/rentalAddOn.interface'

const route = useRoute()
const router = useRouter()
const showCancelModal = ref(false)

const booking = ref<RentalBookingResponse | null>(null)
const addOns = ref<RentalAddOn[]>([])
const loading = ref(false)
const showAddOns = ref(false)

async function loadData() {
  loading.value = true
  try {
    const id = route.params.id as string

    const [bookingData, addOnData] = await Promise.all([
      rentalBookingService.getById(id),
      rentalAddOnService.getAll(),
    ])

    booking.value = bookingData
    addOns.value = addOnData.data
  } catch (err: any) {
    console.error(err)

    const msg =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "Gagal memuat data booking."

    alert(msg)
  } finally {
    loading.value = false
  }
}

onMounted(loadData)

const selectedAddOnNames = computed(() => {
  if (!booking.value) return []
  return booking.value.addOnIds.map((id) => {
    const a = addOns.value.find((o) => o.id === id)
    return a ? a.name : id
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

function formatCurrency(num: number) {
  return num.toLocaleString('id-ID')
}

function goUpdateDetails() {
  if (booking.value) router.push(`/bookings/${booking.value.id}/update-details`)
}

function goUpdateAddOns() {
  if (booking.value) router.push(`/bookings/${booking.value.id}/update-addons`)
}

function goUpdateStatus() {
  if (booking.value) router.push(`/bookings/${booking.value.id}/update-status`)
}

async function cancelBooking() {
  if (!booking.value) return
  try {
    await rentalBookingService.delete(booking.value.id)
    router.push('/bookings')
  } catch (e) {
    console.error(e)
    alert('Gagal menghapus booking.')
  }
}

function handleUpdateDetails() {
  if (booking.value?.status !== 'Upcoming') {
    alert("Update booking details hanya tersedia untuk status 'Upcoming'.")
    return
  }
  goUpdateDetails()
}

function handleUpdateAddOns() {
  if (booking.value?.status !== 'Upcoming') {
    alert("Update Add-Ons hanya tersedia untuk status 'Upcoming'.")
    return
  }
  goUpdateAddOns()
}

function handleUpdateStatus() {
  if (!['Upcoming', 'Ongoing'].includes(booking.value?.status || '')) {
    alert("Update status hanya tersedia untuk status 'Upcoming' atau 'Ongoing'.")
    return
  }
  goUpdateStatus()
}

function handleCancelBooking() {
  if (booking.value?.status !== 'Upcoming') {
    alert("Cancel booking hanya bisa dilakukan pada status 'Upcoming'.")
    return
  }
  showCancelModal.value = true
}
</script>

<template>
  <div class="w-full flex justify-center mt-6 py-15">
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

    <div v-if="loading" class="text-center py-20">Loading...</div>

    <div v-else-if="booking" class="w-[900px] bg-white p-8 rounded-lg shadow-md mt-20">
      <div class="flex justify-between items-center mb-6">
        <h2 class="font-bold text-xl">Booking Details</h2>

        <div class="flex gap-2">
          <!-- UPDATE BOOKING DETAILS -->
          <button
            class="px-3 py-2 rounded text-white"
            :class="
              booking.status === 'Upcoming' ? 'bg-green-600' : 'bg-green-300 cursor-not-allowed'
            "
            @click="handleUpdateDetails"
          >
            Update Booking Details
          </button>

          <!-- UPDATE ADD-ONS -->
          <button
            class="px-3 py-2 rounded text-white"
            :class="
              booking.status === 'Upcoming' ? 'bg-blue-600' : 'bg-blue-300 cursor-not-allowed'
            "
            @click="handleUpdateAddOns"
          >
            Update Add-Ons
          </button>

          <!-- UPDATE STATUS -->
          <button
            class="px-3 py-2 rounded text-white"
            :class="
              ['Upcoming', 'Ongoing'].includes(booking.status)
                ? 'bg-gray-600'
                : 'bg-gray-300 cursor-not-allowed'
            "
            @click="handleUpdateStatus"
          >
            Update Status
          </button>

          <!-- CANCEL BOOKING -->
          <button
            class="px-3 py-2 rounded text-white"
            :class="booking.status === 'Upcoming' ? 'bg-red-500' : 'bg-red-300 cursor-not-allowed'"
            @click="handleCancelBooking"
          >
            Cancel Booking
          </button>
        </div>
      </div>

      <!-- DETAILS GRID -->
      <div class="grid grid-cols-2 gap-y-4 gap-x-16 mb-6">
        <div>
          <p class="font-semibold">Booking ID</p>
          <p>{{ booking.id }}</p>

          <p class="font-semibold mt-4">Pick-up Time</p>
          <p>{{ formatDate(booking.pickUpTime) }}</p>

          <p class="font-semibold mt-4">Pick-up Location</p>
          <p>{{ booking.pickUpLocation }}</p>

          <p class="font-semibold mt-4">Include Driver?</p>
          <p>{{ booking.includeDriver ? 'Yes' : 'No' }}</p>
        </div>

        <div>
          <p class="font-semibold">Vehicle ID</p>
          <RouterLink :to="`/vehicles/${booking.vehicleId}`" class="text-blue-600 underline">
            {{ booking.vehicleId }}
          </RouterLink>

          <p class="font-semibold mt-4">Drop-off Time</p>
          <p>{{ formatDate(booking.dropOffTime) }}</p>

          <p class="font-semibold mt-4">Drop-off Location</p>
          <p>{{ booking.dropOffLocation }}</p>

          <p class="font-semibold mt-4">Status</p>
          <p class="font-semibold">{{ booking.status }}</p>
        </div>
      </div>

      <!-- PRICE -->
      <p class="font-semibold">Total Price</p>
      <p class="text-green-600 font-semibold mb-6">Rp {{ formatCurrency(booking.totalPrice) }}</p>

      <!-- BUTTONS -->
      <div class="flex flex-col gap-3">
        <button class="bg-gray-900 text-white py-2 rounded" @click="showAddOns = true">
          View Add-Ons
        </button>
        <RouterLink to="/bookings" class="bg-gray-500 text-white text-center py-2 rounded">
          Back
        </RouterLink>
      </div>
    </div>

    <!-- ADDONS MODAL -->
    <div v-if="showAddOns" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-md w-[350px]">
        <h3 class="font-bold text-lg mb-4">Add-Ons</h3>

        <div v-if="selectedAddOnNames.length === 0">
          <p class="text-gray-500 text-sm">No Add-Ons Selected</p>
        </div>

        <div v-else class="space-y-2 max-h-60 overflow-y-auto pr-2">
          <p v-for="name in selectedAddOnNames" :key="name" class="border-b pb-1">
            {{ name }}
          </p>
        </div>

        <button
          class="mt-6 bg-gray-700 text-white px-4 py-2 rounded w-full"
          @click="showAddOns = false"
        >
          Close
        </button>
      </div>
    </div>
    <!-- CANCEL BOOKING CONFIRMATION MODAL -->
    <div
      v-if="showCancelModal"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-6 rounded-xl w-[350px] shadow-md">
        <h3 class="text-lg font-bold mb-3 text-red-600">Cancel Booking</h3>

        <p class="text-gray-700 mb-6">Apakah kamu yakin ingin membatalkan booking ini?</p>

        <div class="flex justify-end gap-3">
          <button
            class="px-4 py-2 rounded border border-gray-300 hover:bg-gray-100"
            @click="showCancelModal = false"
          >
            Batal
          </button>

          <button
            class="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
            @click="cancelBooking(); showCancelModal = false"
          >
            Ya, Cancel
          </button>

        </div>
      </div>
    </div>
  </div>
</template>
