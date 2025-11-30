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
          <RouterLink to="/bookings" class="text-gray-600 hover:underline font-medium"
            >Bookings</RouterLink
          >
          <RouterLink to="/maintenance" class="text-[#82B2C0] hover:text-[#82B2C0] font-medium"
            >Maintenance</RouterLink
          >
        </div>
      </div>
    </nav>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-20">Loading...</div>

    <!-- Main Content -->
    <div v-else-if="record" class="w-[900px] bg-white p-8 rounded-lg shadow-md mt-20">

      <div class="flex justify-between items-center mb-6">
        <h2 class="font-bold text-xl">Maintenance Record Details</h2>

        <div class="flex gap-2">
          <!-- UPDATE -->
          <button
            class="px-3 py-2 rounded text-white bg-blue-600 hover:bg-blue-700"
            @click="goUpdate"
          >
            Update
          </button>

          <!-- DELETE -->
          <button
            class="px-3 py-2 rounded text-white bg-red-500 hover:bg-red-600"
            @click="handleDelete"
          >
            Delete
          </button>
        </div>
      </div>

      <!-- DETAILS GRID -->
      <div class="grid grid-cols-2 gap-y-4 gap-x-16 mb-6">
        <div>
          <p class="font-semibold">Record ID</p>
          <p>{{ record.id }}</p>

          <p class="font-semibold mt-4">Service Date</p>
          <p>{{ formatDate(record.serviceDate) }}</p>

          <p class="font-semibold mt-4">Cost</p>
          <p class="text-green-600 font-semibold">
            Rp {{ formatCurrency(record.cost) }}
          </p>
        </div>

        <div>
          <p class="font-semibold">Vehicle</p>
          <p v-if="vehicle">
            <RouterLink :to="`/vehicles/${vehicle.id}`" class="text-blue-600 underline">
              {{ vehicle.id }} — {{ vehicle.brand }} {{ vehicle.model }}
            </RouterLink>
          </p>
          <p v-else class="text-gray-500 text-sm">Loading vehicle...</p>

          <p class="font-semibold mt-4">Status</p>
          <p>{{ record.status }}</p>
        </div>
      </div>

      <p class="font-semibold mt-4">Description</p>
      <p>{{ record.description }}</p>

      <p class="font-semibold mt-4">Vendor Note</p>
      <p>{{ record.vendorNote || "-" }}</p>

      <!-- BUTTONS -->
      <div class="flex flex-col gap-3 mt-6">
        <RouterLink
          to="/maintenance"
          class="bg-gray-500 text-white text-center py-2 rounded"
        >
          Back
        </RouterLink>
      </div>
    </div>

    <!-- DELETE CONFIRM MODAL -->
    <div
      v-if="showDeleteModal"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-6 rounded-xl w-[350px] shadow-md">
        <h3 class="text-lg font-bold mb-3 text-red-600">Delete Record</h3>

        <p class="text-gray-700 mb-6">
          Apakah kamu yakin ingin menghapus record ini?
        </p>

        <div class="flex justify-end gap-3">
          <button
            class="px-4 py-2 rounded border border-gray-300 hover:bg-gray-100"
            @click="showDeleteModal = false"
          >
            Batal
          </button>

          <button
            class="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700"
            @click="deleteRecord(); showDeleteModal = false"
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue"
import { useRoute, useRouter } from "vue-router"
import { maintenanceService } from "@/services/maintenanceRecord.service"
import { vehicleService } from "@/services/vehicle.service"
import { toast } from "vue-sonner"

const route = useRoute()
const router = useRouter()

const record = ref<any>(null)
const vehicle = ref<any>(null)
const loading = ref(false)
const showDeleteModal = ref(false)

async function loadData() {
  loading.value = true
  try {
    const id = route.params.id as string
    record.value = await maintenanceService.getById(id)

    try {
      vehicle.value = await vehicleService.getVehicleById(record.value.vehicleId)
    } catch (e) {
      console.error("Gagal load vehicle", e)
      toast.error("Gagal memuat data kendaraan.")
    }
  } catch (err) {
    console.error(err)
    toast.error("Gagal memuat Maintenance Record.")
  } finally {
    loading.value = false
  }
}

onMounted(loadData)

function goUpdate() {
  if (record.value) {
    // Kirim ke halaman update dengan ID
    router.push(`/maintenance/update/${record.value.id}`)
  }
}

function handleDelete() {
  showDeleteModal.value = true
}

async function deleteRecord() {
  if (!record.value) return
  try {
    await maintenanceService.delete(record.value.id)
    toast.success("Record berhasil dihapus!")
    router.push("/maintenance")
  } catch (e) {
    console.error(e)
    toast.error("Gagal menghapus record.")
  }
}

function formatCurrency(num: number) {
  return num.toLocaleString("id-ID")
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("id-ID")
}
</script>
