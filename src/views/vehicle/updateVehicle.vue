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
    <h2 class="text-2xl font-bold mb-6 text-gray-800">Update Kendaraan</h2>

    <div v-if="loading" class="text-center py-10 text-gray-500">Loading...</div>
    <div v-else-if="error" class="text-center py-10 text-red-600 font-medium">
      {{ error }}
    </div>

    <form v-else @submit.prevent="handleSubmit" class="space-y-5">
      <div>
        <label class="block text-gray-700 mb-2">Vendor Rental</label>
        <select
          v-model="form.rentalVendorId"
          class="w-full border border-gray-300 rounded-lg p-2 focus:ring focus:ring-blue-300"
          disabled
        >
          <option :value="currentUser?.id">{{ currentUser?.role === 'RENTAL_VENDOR' ? 'Saya' : 'SUPERADMIN' }}</option>
        </select>

      </div>

      <div>
        <label class="block text-gray-700 mb-2">Lokasi Kendaraan</label>
        <select
          v-model="form.location"
          class="w-full border border-gray-300 rounded-lg p-2"
          required
        >
          <option disabled value="">Pilih Lokasi</option>
          <option v-for="loc in availableLocations" :key="loc" :value="loc">{{ loc }}</option>
        </select>
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Tipe Kendaraan</label>
        <select v-model="form.type" class="w-full border border-gray-300 rounded-lg p-2" required>
          <option disabled value="">Pilih tipe</option>
          <option>Sedan</option>
          <option>SUV</option>
          <option>MPV</option>
          <option>Luxury</option>
        </select>
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Merek Kendaraan</label>
        <input
          v-model="form.brand"
          type="text"
          class="w-full border border-gray-300 rounded-lg p-2"
          required
        />
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Model Kendaraan</label>
        <input
          v-model="form.model"
          type="text"
          class="w-full border border-gray-300 rounded-lg p-2"
          required
        />
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Tahun Keluaran</label>
        <input
          v-model.number="form.productionYear"
          type="number"
          min="1980"
          max="2099"
          class="w-full border border-gray-300 rounded-lg p-2"
          required
        />
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Nomor Plat</label>
        <input
          v-model="form.licensePlate"
          type="text"
          class="w-full border border-gray-300 rounded-lg p-2 uppercase"
          required
        />
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Kapasitas</label>
        <input
          v-model.number="form.capacity"
          type="number"
          min="1"
          class="w-full border border-gray-300 rounded-lg p-2"
          required
        />
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Transmisi</label>
        <select
          v-model="form.transmission"
          class="w-full border border-gray-300 rounded-lg p-2"
          required
        >
          <option disabled value="">Pilih transmisi</option>
          <option>Manual</option>
          <option>Automatic</option>
        </select>
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Tipe Bahan Bakar</label>
        <select
          v-model="form.fuelType"
          class="w-full border border-gray-300 rounded-lg p-2"
          required
        >
          <option disabled value="">Pilih bahan bakar</option>
          <option>Bensin</option>
          <option>Diesel</option>
          <option>Listrik</option>
          <option>Hybrid</option>
        </select>
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Harga Sewa / Hari</label>
        <input
          v-model.number="form.price"
          type="number"
          min="10000"
          step="1000"
          class="w-full border border-gray-300 rounded-lg p-2"
          required
        />
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Status</label>
        <select
          v-model="form.status"
          class="w-full border border-gray-300 rounded-lg p-2"
          required
          :disabled="vehicle?.status === 'In Use'"
        >
          <option value="Available">Available</option>
          <option value="Unavailable">Unavailable</option>
        </select>
        <p v-if="vehicle?.status === 'In Use'" class="text-sm text-red-600 mt-1">
          Kendaraan sedang disewa, status tidak bisa diubah.
        </p>
      </div>

      <div class="flex justify-end space-x-4 pt-4">
        <button
          type="button"
          class="px-5 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
          @click="goBack"
        >
          Cancel
        </button>
        <button
          type="submit"
          class="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          :disabled="vehicle?.status === 'In Use'"
        >
          Save
        </button>
      </div>

      <p v-if="errorMessage" class="text-red-600 font-medium pt-2">{{ errorMessage }}</p>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVehicleStore } from '@/stores/vehicles/vehicle.store'
import api from '@/plugins/api'
import type { Vehicle, VehicleRequest } from '@/interfaces/vehicle.interface'
import { toast } from 'vue-sonner'

const route = useRoute()
const router = useRouter()
const vehicleStore = useVehicleStore()

const vehicle = ref<Vehicle | null>(null)
const loading = ref(true)
const error = ref<string | null>(null)
const errorMessage = ref<string>('')
function getCurrentUser() {
  const raw = localStorage.getItem('user')
  if (!raw) return null
  try {
    return JSON.parse(raw) // { id: string, role: string, ... }
  } catch {
    return null
  }
}
const currentUser = ref<{ id: string; role: string } | null>(getCurrentUser())

const form = ref<VehicleRequest>({
  id: '',
  rentalVendorId: '',
  type: '',
  brand: '',
  model: '',
  productionYear: new Date().getFullYear(),
  location: '',
  licensePlate: '',
  capacity: 1,
  transmission: '',
  fuelType: '',
  price: 0,
  status: 'Available',
})

const vendors = ref<{ id: string; name: string }[]>([])
const availableLocations = ref<string[]>([])

const fetchVendors = async () => {
  if (!currentUser.value) return

  try {
    if (currentUser.value.role === 'RENTAL_VENDOR') {
      // Rental vendor hanya bisa pilih dirinya sendiri
      form.value.rentalVendorId = currentUser.value.id
      vendors.value = [{ id: currentUser.value.id, name: 'Saya' }]
    } else if (currentUser.value.role === 'SUPERADMIN') {
      // Superadmin bisa pilih semua vendor
      const res = await axios.get('http://localhost:8081/api/users/endusers', {
        params: { role: 'RENTAL_VENDOR' }
      })
      vendors.value = res.data.data.map((v: any) => ({
        id: v.id,
        name: v.name
      })) || []
    }
  } catch (e) {
    console.error(e)
    toast.error('Gagal memuat vendor.')
  }
}
const fetchLocations = async () => {
  try {
    const res = await api.get(import.meta.env.VITE_API_URL + '/locations')
    availableLocations.value = res.data || []
  } catch {
    toast.error('Gagal memuat lokasi.')
  }
}

const fetchVehicle = async () => {
  try {
    const id = route.params.id as string
    if (!id) throw new Error('ID kendaraan tidak ditemukan.')

    const data = await vehicleStore.getVehicleById(id)
    if (!data) throw new Error('Kendaraan tidak ditemukan.')

    vehicle.value = data

    form.value = {
      id: data.id,
      rentalVendorId: data.rentalVendorId,
      type: data.type,
      brand: data.brand,
      model: data.model,
      productionYear: data.productionYear,
      location: data.location,
      licensePlate: data.licensePlate,
      capacity: data.capacity,
      transmission: data.transmission,
      fuelType: data.fuelType,
      price: data.price,
      status: data.status,
    }
  } catch (e: any) {
    error.value = e.message || 'Gagal memuat kendaraan.'
    toast.error(error.value ?? '')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (vehicle?.value?.status === 'In Use') return

  errorMessage.value = ''
  try {
    const updated = await vehicleStore.updateVehicle(form.value)
    if (updated) {
      toast.success('Kendaraan berhasil diperbarui!')
      router.push(`/vehicles/${updated.id}`)
    }
  } catch (e: any) {
    errorMessage.value = e.response?.data?.message || e.message || 'Gagal memperbarui kendaraan.'
    toast.error(errorMessage.value)
  }
}

const goBack = () => router.push('/vehicles')

onMounted(() => {
  fetchVendors()
  fetchLocations()
  fetchVehicle()
})
</script>
