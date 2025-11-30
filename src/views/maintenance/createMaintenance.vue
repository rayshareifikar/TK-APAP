<template>
  <div class="max-w-xl mx-auto mt-24 bg-white shadow-lg rounded-2xl p-8">
    <!-- Navbar -->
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

    <h1 class="text-xl font-bold mb-4 text-gray-800">Create Maintenance Record</h1>

    <!-- Error message -->
    <div v-if="apiError" class="mb-4 p-3 bg-red-200 text-red-800 rounded">
      {{ apiError }}
    </div>
    <div v-if="vehicleStatusError" class="mb-4 p-3 bg-red-200 text-red-800 rounded">
      {{ vehicleStatusError }}
    </div>

    <form @submit.prevent="submitForm" class="space-y-4">
      <!-- Vehicle Dropdown -->
      <div>
        <label class="block mb-1 font-medium">Vehicle</label>
        <select
          v-model="form.vehicleId"
          @change="checkVehicleStatus"
          class="border rounded p-2 w-full"
        >
          <option disabled value="">-- Select Vehicle --</option>
          <option v-for="v in vehicles" :key="v.id" :value="v.id">
            {{ v.brand }} {{ v.model }} ({{ v.status }})
          </option>
        </select>
      </div>

      <!-- Service Date -->
      <div>
        <label class="block mb-1 font-medium">Service Date</label>
        <input type="date" v-model="form.serviceDate" class="border rounded p-2 w-full" />
      </div>

      <!-- Description -->
      <div>
        <label class="block mb-1 font-medium">Description</label>
        <textarea v-model="form.description" rows="3" class="border rounded p-2 w-full"></textarea>
      </div>

      <!-- Cost -->
      <div>
        <label class="block mb-1 font-medium">Cost</label>
        <input type="number" min="0" v-model="form.cost" class="border rounded p-2 w-full" />
      </div>

      <!-- Vendor Note -->
      <div>
        <label class="block mb-1 font-medium">Vendor Note</label>
        <textarea v-model="form.vendorNote" rows="2" class="border rounded p-2 w-full"></textarea>
      </div>

      <!-- Buttons -->
      <div class="flex justify-between mt-6">
        <RouterLink
          to="/maintenance"
          class="px-5 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
        >
          Back
        </RouterLink>
        <button
          type="submit"
          :disabled="isSubmitting || !!vehicleStatusError"
          class="px-5 py-2 bg-[#82B2C0] text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400"
        >
          Create
        </button>

      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { maintenanceService } from '@/services/maintenanceRecord.service'
import axios from 'axios'
import type { CreateMaintenanceRecordRequest } from '@/interfaces/maintenanceRecord.interface'

const router = useRouter()
const vehicles = ref<any[]>([])
const isSubmitting = ref(false)

// ✅ TypeScript-safe: string atau null
const vehicleStatusError = ref<string | null>(null)
const apiError = ref<string | null>(null)

// Form state
const form = ref<CreateMaintenanceRecordRequest>({
  vehicleId: '',
  rentalVendorId: 1,
  serviceDate: '',
  description: '',
  cost: 0,
  vendorNote: '',
  status: 'Pending',
})

// Load vehicles from API
const loadVehicles = async () => {
  try {
    const res = await axios.get(import.meta.env.VITE_API_URL + '/vehicles')
    vehicles.value = res.data.data || res.data || []
  } catch {
    toast.error('Gagal memuat vehicle')
  }
}

// Check selected vehicle status
const checkVehicleStatus = () => {
  const v = vehicles.value.find((x) => x.id === form.value.vehicleId)
  vehicleStatusError.value =
    v && v.status !== 'Available'
      ? `Vehicle status: '${v.status}'. Only 'Available' vehicles can be maintained.`
      : null

  // contoh kalau mau langsung kasih toast
  if (vehicleStatusError.value) toast.error(vehicleStatusError.value || '')
}


// Submit form
// Submit form
const submitForm = async () => {
  if (vehicleStatusError.value) return
  isSubmitting.value = true
  apiError.value = null

  try {
    await maintenanceService.createMaintenanceRecord(form.value)
    // Pastikan toast.error / toast.success selalu menerima string
    toast.success('Maintenance record created!')
    router.push('/maintenance')
  } catch (err: any) {
    // fallback ke string kosong jika null
    apiError.value = err?.response?.data?.message || 'Failed to create record'
    toast.error(apiError.value || '')  // <-- perbaikan TS2345
  } finally {
    isSubmitting.value = false
  }
}


onMounted(loadVehicles)
</script>
