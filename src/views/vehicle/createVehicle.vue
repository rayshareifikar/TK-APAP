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
    <h2 class="text-2xl font-bold mb-6 text-gray-800">Tambah Kendaraan Baru</h2>

    <form @submit.prevent="handleSubmit" class="space-y-5">
      <div>
        <label class="block text-gray-700 mb-2">Vendor Rental</label>
        <select
          v-model="form.rentalVendorId"
          @change="fetchLocations"
          class="w-full border border-gray-300 rounded-lg p-2 focus:ring focus:ring-blue-300"

          :disabled="currentUser?.role === 'RENTAL_VENDOR'"
        >
          <option disabled value="">Pilih Vendor</option>
          <option v-for="vendor in vendors" :key="vendor.id" :value="vendor.id">
            {{ vendor.name }}
          </option>
        </select>
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Tipe Kendaraan</label>
        <select
          v-model="form.type"
          class="w-full border border-gray-300 rounded-lg p-2"
          required
        >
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
          placeholder="Contoh: Toyota"
          required
        />
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Model Kendaraan</label>
        <input
          v-model="form.model"
          type="text"
          class="w-full border border-gray-300 rounded-lg p-2"
          placeholder="Contoh: Avanza"
          required
        />
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Tahun Keluaran</label>
        <input
          v-model.number="form.productionYear"
          type="number"
          class="w-full border border-gray-300 rounded-lg p-2"
          min="1980"
          max="2099"
          required
        />
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Lokasi Kendaraan</label>
        <select
          v-model="form.location"
          class="w-full border border-gray-300 rounded-lg p-2"
          required
        >
          <option disabled value="">Pilih lokasi</option>
          <option v-for="loc in availableLocations" :key="loc" :value="loc">
            {{ loc }}
          </option>
        </select>
      </div>

      <div>
        <label class="block text-gray-700 mb-2">Nomor Plat</label>
        <input
          v-model="form.licensePlate"
          type="text"
          class="w-full border border-gray-300 rounded-lg p-2 uppercase"
          placeholder="Contoh: B 1234 XYZ"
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
        >
          Save
        </button>
      </div>


      <p v-if="errorMessage" class="text-red-600 font-medium pt-2">
        {{ errorMessage }}
      </p>


    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import api from "@/plugins/api"
import { useVehicleStore } from '@/stores/vehicles/vehicle.store'
import type { VehicleRequest } from '@/interfaces/vehicle.interface'
import axios from 'axios'

// Ambil user dari localStorage (JWT atau data login)
function getCurrentUser() {
  const raw = localStorage.getItem('user')
  if (!raw) return null
  try {
    return JSON.parse(raw) // { id: string, role: string, ... }
  } catch {
    return null
  }
}

const router = useRouter()
const vehicleStore = useVehicleStore()

const currentUser = ref<{ id: string; role: string } | null>(getCurrentUser())

const form = ref<VehicleRequest>({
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
  } catch (e) {
    console.error(e)
    toast.error('Gagal memuat lokasi.')
  }
}

const errorMessage = ref<string>('')

const handleSubmit = async () => {
  errorMessage.value = ''
  try {
    const result = await vehicleStore.createVehicle(form.value)
    if (result) {
      toast.success('Kendaraan berhasil ditambahkan!')
      router.push('/vehicles')
    }
  } catch (e: any) {
    console.error(e)
    const message =
      e.response?.data?.message ||
      e.response?.data?.error ||
      e.message ||
      'Terjadi kesalahan saat menyimpan kendaraan.'
    errorMessage.value = message
    toast.error(message)
  }
}

const goBack = () => router.push('/vehicles')

onMounted(() => {
  fetchVendors()
  fetchLocations()
})

</script>
