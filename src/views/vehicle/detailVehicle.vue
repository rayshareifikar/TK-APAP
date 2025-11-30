<template>
  <div class="max-w-3xl mx-auto bg-white shadow-lg rounded-2xl p-8 mt-10 pt-24 px-6">
    <nav
      class="fixed top-0 left-0 w-full z-50 bg-[#F9F5F2] shadow-[0_2px_6px_rgba(0,0,0,0.1)] border-b border-[#E5D6CE]"
    >
      <div class="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
        <h1 class="text-2xl font-bold text-[#82B2C0]">
          <RouterLink to="/">Vehicle Rental App</RouterLink>
        </h1>
        <div class="space-x-6">
          <RouterLink to="/vehicles" class="text-[#82B2C0] hover:text-[#82B2C0] font-medium"
            >Vehicles</RouterLink
          >
          <RouterLink to="/bookings" class="text-gray-600 hover:underline font-medium"
            >Bookings</RouterLink
          >
          <RouterLink to="/maintenance" class="text-gray-600 hover:underline font-medium"
            >Maintenance</RouterLink
          >
        </div>
      </div>
    </nav>

    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800">Vehicle Details</h2>

      <div class="flex gap-3" v-if="vehicle?.status !== 'In Use'">
        <button
          @click="goToEdit"
          class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg"
        >
          Update Vehicle Details
        </button>
        <button
          @click="handleDelete"
          class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
        >
          Delete Vehicle
        </button>
      </div>

      <p v-else class="text-red-600 font-medium">
        Kendaraan sedang disewa, tidak dapat diubah atau dihapus.
      </p>
    </div>

    <div v-if="loading" class="text-center py-10 text-gray-500">Loading vehicle details...</div>

    <div v-else-if="error" class="text-center py-10 text-red-600 font-medium">
      {{ error }}
    </div>

    <div v-else-if="vehicle" class="grid grid-cols-2 gap-y-3 gap-x-8 text-gray-700">
      <p>
        <strong>Vehicle ID:</strong> <span class="font-semibold">{{ vehicle.id }}</span>
      </p>
      <p>
        <strong>Vendor ID:</strong>
        <span class="font-semibold">{{ vehicle.rentalVendorId || '-' }}</span>
      </p>
      <p>
        <strong>Vehicle Type:</strong> <span class="font-semibold">{{ vehicle.type }}</span>
      </p>
      <p>
        <strong>Vehicle Brand:</strong> <span class="font-semibold">{{ vehicle.brand }}</span>
      </p>
      <p>
        <strong>Vehicle Model:</strong> <span class="font-semibold">{{ vehicle.model }}</span>
      </p>
      <p>
        <strong>Vehicle Production Year:</strong>
        <span class="font-semibold">{{ vehicle.productionYear }}</span>
      </p>
      <p>
        <strong>Location:</strong> <span class="font-semibold">{{ vehicle.location }}</span>
      </p>
      <p>
        <strong>License Plate:</strong>
        <span class="font-semibold uppercase">{{ vehicle.licensePlate }}</span>
      </p>
      <p>
        <strong>Capacity:</strong> <span class="font-semibold">{{ vehicle.capacity }} orang</span>
      </p>
      <p>
        <strong>Transmission:</strong> <span class="font-semibold">{{ vehicle.transmission }}</span>
      </p>
      <p>
        <strong>Fuel Type:</strong> <span class="font-semibold">{{ vehicle.fuelType }}</span>
      </p>
      <p>
        <strong>Price per Day:</strong>
        <span class="font-semibold text-green-600">{{ formatCurrency(vehicle.price) }}</span>
      </p>
      <p>
        <strong>Status:</strong> <span class="font-semibold">{{ vehicle.status }}</span>
      </p>
    </div>
    <button
      @click="goBack"
      :disabled="loading"
      class="mt-4 w-full bg-[#82B2C0] text-white py-2 rounded hover:bg-[#6fa2b1]"
    >
      Back
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVehicleStore } from '@/stores/vehicles/vehicle.store'
import { toast } from 'vue-sonner'
import type { Vehicle } from '@/interfaces/vehicle.interface'

const route = useRoute()
const router = useRouter()
const vehicleStore = useVehicleStore()

const vehicle = ref<Vehicle | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)

const fetchVehicleDetail = async () => {
  try {
    const id = route.params.id as string
    if (!id) {
      error.value = 'ID kendaraan tidak ditemukan.'
      return
    }
    const data = await vehicleStore.getVehicleById(id)
    if (data) vehicle.value = data
    else error.value = 'Kendaraan tidak ditemukan.'
  } catch (err: any) {
    console.error('Fetch detail error:', err)
    error.value = 'Gagal memuat kendaraan.'
    toast.error(error.value)
  } finally {
    loading.value = false
  }
}

const goBack = () => router.push('/vehicles')

const goToEdit = () => {
  if (vehicle.value?.id) router.push(`/vehicles/${vehicle.value.id}/update`)
}

const handleDelete = async () => {
  if (!vehicle.value?.id) return

  if (vehicle.value.status === 'In Use') {
    toast.error('Kendaraan sedang disewa, tidak dapat dihapus.')
    return
  }

  const confirmDelete = confirm('Apakah kamu yakin ingin menghapus kendaraan ini?')
  if (!confirmDelete) return

  try {
    await vehicleStore.deleteVehicle(vehicle.value.id)
    toast.success('Kendaraan berhasil dihapus.')
    router.push('/vehicles')
  } catch (err: any) {
    console.error(err)
    toast.error('Gagal menghapus kendaraan.')
  }
}

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 2,
  }).format(value)

onMounted(fetchVehicleDetail)
</script>
