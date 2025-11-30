<template>
  <div class="w-full flex justify-center mt-3">

    <!-- Navbar -->
    <nav class="fixed top-0 left-0 w-full z-50 bg-[#F9F5F2] shadow-[0_2px_6px_rgba(0,0,0,0.1)] border-b border-[#E5D6CE]">
      <div class="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
        <h1 class="text-2xl font-bold text-[#82B2C0]">
          <RouterLink to="/">Vehicle Rental App</RouterLink>
        </h1>
        <div class="space-x-6">
          <RouterLink to="/vehicles" class="text-gray-600 font-semibold hover:underline">Vehicles</RouterLink>
          <RouterLink to="/maintenance" class="text-[#82B2C0] font-medium">Maintenance</RouterLink>
        </div>
      </div>
    </nav>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-20">Loading...</div>

    <!-- Update Form -->
    <div v-else-if="record" class="w-[900px] bg-white p-8 rounded-lg shadow-md mt-20">
      <h2 class="font-bold text-xl mb-6">Update Maintenance Record</h2>

      <form @submit.prevent="submitForm" class="space-y-4">

        <!-- Vehicle (readonly) -->
        <div>
          <label class="block mb-1 font-medium">Vehicle</label>
          <input
            type="text"
            :value="vehicle ? `${vehicle.brand} ${vehicle.model}` : ''"
            readonly
            class="border rounded p-2 w-full bg-gray-100"
          />
        </div>

        <!-- Service Date -->
        <div>
          <label class="block mb-1 font-medium">Service Date</label>
          <input
            type="date"
            v-model="form.serviceDate"
            class="border rounded p-2 w-full"
            required
          />
        </div>

        <!-- Description -->
        <div>
          <label class="block mb-1 font-medium">Description</label>
          <textarea
            v-model="form.description"
            rows="3"
            class="border rounded p-2 w-full"
            required
          ></textarea>
        </div>

        <!-- Cost -->
        <div>
          <label class="block mb-1 font-medium">Cost</label>
          <input
            type="number"
            min="0"
            v-model.number="form.cost"
            class="border rounded p-2 w-full"
            required
          />
        </div>

        <!-- Vendor Note -->
        <div>
          <label class="block mb-1 font-medium">Vendor Note</label>
          <textarea
            v-model="form.vendorNote"
            rows="2"
            class="border rounded p-2 w-full"
          ></textarea>
        </div>

        <!-- Status -->
        <div>
          <label class="block mb-1 font-medium">Status</label>
          <select v-model="form.status" class="border rounded p-2 w-full" required>
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <!-- Buttons -->
        <div class="flex gap-3 mt-4">
          <RouterLink to="/maintenance" class="bg-gray-500 text-white text-center py-2 px-4 rounded">Cancel</RouterLink>
          <button type="submit" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Save Changes</button>
        </div>
      </form>
    </div>

    <!-- Confirmation Modal -->
    <div
      v-if="showConfirmModal"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
    >
      <div class="bg-white p-6 rounded-xl w-[350px] shadow-md">
        <h3 class="text-lg font-bold mb-3 text-blue-600">Confirm Update</h3>
        <p class="text-gray-700 mb-6">Apakah kamu yakin ingin mengubah maintenance record ini?</p>
        <div class="flex justify-end gap-3">
          <button
            class="px-4 py-2 rounded border border-gray-300 hover:bg-gray-100"
            @click="showConfirmModal = false"
          >Batal</button>
          <button
            class="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
            @click="confirmUpdate"
          >Ya, Ubah</button>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { maintenanceService } from "@/services/maintenanceRecord.service";
import { vehicleService } from "@/services/vehicle.service";
import { toast } from "vue-sonner";
import type { UpdateMaintenanceRecordRequest } from "@/interfaces/maintenanceRecord.interface";

const route = useRoute();
const router = useRouter();

const record = ref<any>(null);
const vehicle = ref<any>(null);
const loading = ref(false);
const showConfirmModal = ref(false);

// Form state (pastikan semua string ada default value)
const form = ref<UpdateMaintenanceRecordRequest>({
  id: "",
  vehicleId: "",
  rentalVendorId: 0,
  serviceDate: "",
  description: "",
  cost: 0,
  vendorNote: "",
  status: "Pending",
});

onMounted(async () => {
  loading.value = true;
  try {
    const id = route.params.id as string;
    if (!id) throw new Error("ID maintenance record tidak ditemukan");

    const rec = await maintenanceService.getById(id);
    record.value = rec;

    vehicle.value = await vehicleService.getVehicleById(rec.vehicleId);

    // Pre-fill form (pastikan semua field string tidak undefined)
    form.value = {
      id: rec.id || "",
      vehicleId: rec.vehicleId || "",
      rentalVendorId: rec.rentalVendorId || 0,
      serviceDate: rec.serviceDate,
      description: rec.description || "",
      cost: rec.cost || 0,
      vendorNote: rec.vendorNote || "",
      status: rec.status || "Pending",
    };
  } catch (e) {
    console.error(e);
    toast.error("Gagal memuat data.");
  } finally {
    loading.value = false;
  }
});

function submitForm() {
  showConfirmModal.value = true;
}

async function confirmUpdate() {
  if (!record.value) return;
  showConfirmModal.value = false;

  const payload: UpdateMaintenanceRecordRequest = {
    id: String(record.value.id),
    vehicleId: String(form.value.vehicleId),
    rentalVendorId: Number(form.value.rentalVendorId),
    serviceDate: String(form.value.serviceDate),
    description: String(form.value.description),
    cost: Number(form.value.cost),
    vendorNote: String(form.value.vendorNote),
    status: String(form.value.status),
  };

  console.log("Payload dikirim ke backend:", payload);

  try {
    await maintenanceService.update(payload);
    toast.success("Maintenance record berhasil diperbarui!");
    router.push(`/maintenance`);
  } catch (err: any) {
    console.error("Error update record:", err);
    toast.error(err.response?.data?.message || "Gagal memperbarui record.");
  }
}
</script>
