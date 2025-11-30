<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import api from "@/plugins/api";
import { toast } from "vue-sonner";
import { rentalBookingService } from "@/services/rentalBooking.service";
import type { Vehicle } from "@/interfaces/vehicle.interface";

const router = useRouter();
const route = useRoute();
const bookingId = route.params.id as string;

const availableLocations = ref<string[]>([]);
const vehicles = ref<Vehicle[]>([]);
const selectedVehicle = ref<Vehicle>(null);
const loading = ref(false);
const showConfirmModal = ref(false);



const form = ref({
  includeDriver: false,
  pickUpLocation: "",
  dropOffLocation: "",
  pickUpTime: "",
  dropOffTime: "",
  capacityNeeded: 1,
  transmissionNeeded: "Manual",
  vehicleId: "",
});

function toDatetimeLocal(dt: string) {
  if (!dt) return "";
  const d = new Date(dt);
  const pad = (n: number) => n.toString().padStart(2, "0");

  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}




onMounted(async () => {
  try {
    const locRes = await api.get(import.meta.env.VITE_API_URL + "/locations");
    availableLocations.value = locRes.data || [];

    loading.value = true;
    const res = await rentalBookingService.getById(bookingId);

    form.value.includeDriver = res.includeDriver ?? false;
    form.value.pickUpLocation = res.pickUpLocation;
    form.value.dropOffLocation = res.dropOffLocation;
    form.value.pickUpTime = toDatetimeLocal(res.pickUpTime);
    form.value.dropOffTime = toDatetimeLocal(res.dropOffTime);
    form.value.capacityNeeded = res.capacityNeeded ?? 1;
    form.value.transmissionNeeded = res.transmissionNeeded ?? "Manual";
    form.value.vehicleId = res.vehicleId ?? "";

    if (res.vehicleId) {
      const allVehicles = await api.get(import.meta.env.VITE_API_URL + "/vehicles/available");
      selectedVehicle.value = (allVehicles.data.data || []).find((v: Vehicle) => v.id === res.vehicleId) || null;
    }

  }catch (err: any) {
    console.error(err)

    const msg =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "Gagal memuat data booking."

    alert(msg)

  } finally {
    loading.value = false;
  }
});

const searchVehicles = async () => {
  try {
    loading.value = true;
    const res = await api.get(import.meta.env.VITE_API_URL + "/vehicles/available");
    vehicles.value = (res.data.data || []).filter(
      (v: any) =>
        v.status === "Available" &&
        v.capacity >= form.value.capacityNeeded &&
        v.transmission === form.value.transmissionNeeded &&
        v.location === form.value.pickUpLocation
    );
    if (!vehicles.value.length) toast.error("Vehicle tidak ditemukan");
  } catch {
    toast.error("Gagal memuat kendaraan");
  } finally {
    loading.value = false;
  }
};

const totalPrice = computed(() => {
  if (!selectedVehicle.value) return 0;
  const days =
    (new Date(form.value.dropOffTime).getTime() -
      new Date(form.value.pickUpTime).getTime()) /
    (1000 * 60 * 60 * 24);
  return selectedVehicle.value.price * Math.max(days, 1);
});



const performUpdate = async () => {
  try {
    await rentalBookingService.updateDetails({
      id: bookingId,
      ...form.value,
      vehicleId: selectedVehicle.value.id,
      totalPrice: totalPrice.value,
    });

    toast.success("Booking berhasil diperbarui");
    router.push(`/bookings/${bookingId}`);
  } catch (err: any) {
    console.error("UPDATE ERROR:", err.response?.data);

    const errorMessage =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.response?.data?.errors ||
      "Gagal update booking";

    toast.error(`Error: ${errorMessage}`);
  }
};
const updateBooking = () => {
  if (!selectedVehicle.value) {
    toast.error("Pilih kendaraan terlebih dahulu");
    return;
  }

  showConfirmModal.value = true;
};

</script>

<template>
  <div class="max-w-3xl mx-auto mt-10 p-6 bg-white rounded-lg shadow pt-24">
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
    <h2 class="text-xl font-bold mb-4">Update Booking</h2>

    <div v-if="loading">Loading...</div>

    <form v-else @submit.prevent="updateBooking" class="space-y-4">

      <label class="flex items-center gap-2">
        <input type="checkbox" v-model="form.includeDriver" />
        Include Driver
      </label>

      <div class="flex gap-4">
        <select v-model="form.pickUpLocation" class="flex-1 border p-2 rounded" required>
          <option value="" disabled>Pick-up Location</option>
          <option v-for="loc in availableLocations" :key="loc" :value="loc">{{ loc }}</option>
        </select>
        <select v-model="form.dropOffLocation" class="flex-1 border p-2 rounded" required>
          <option value="" disabled>Drop-off Location</option>
          <option v-for="loc in availableLocations" :key="loc+'-drop'" :value="loc">{{ loc }}</option>
        </select>
      </div>

      <div class="flex gap-4">
        <input type="datetime-local" v-model="form.pickUpTime" class="flex-1 border p-2 rounded" required />
        <input type="datetime-local" v-model="form.dropOffTime" class="flex-1 border p-2 rounded" required />
      </div>

      <div class="flex gap-4">
        <input type="number" v-model="form.capacityNeeded" min="1" placeholder="Capacity Needed" class="flex-1 border p-2 rounded" />
        <select v-model="form.transmissionNeeded" class="flex-1 border p-2 rounded">
          <option value="Manual">Manual</option>
          <option value="Automatic">Automatic</option>
        </select>
      </div>

      <button type="button" @click="searchVehicles" class="w-full bg-[#82B2C0] text-white px-3 py-2 rounded">
        Search for Vehicles
      </button>

      <div v-if="vehicles.length" class="mt-4 space-y-3">
        <h3 class="font-semibold">Available Vehicles</h3>
        <div
          v-for="v in vehicles"
          :key="v.id"
          @click="selectedVehicle = v"
          :class="['p-3 border rounded cursor-pointer', selectedVehicle?.id === v.id ? 'bg-green-100 border-green-400' : '']"
        >
          <p>{{ v.brand }} - {{ v.model }} - ({{ v.type }})</p>
          <p class="font-bold text-[#82B2C0]">Price per Day: Rp {{ v.price.toLocaleString('id-ID') }}</p>
        </div>

        <div v-if="selectedVehicle" class="border p-4 rounded mt-4 bg-gray-50">
          <h4 class="font-bold text-lg mb-2">Selected Vehicle Details</h4>

          <div class="grid grid-cols-2 gap-y-2">
            <div>
              <p class="font-semibold">Brand</p>
              <p>{{ selectedVehicle.brand }}</p>
            </div>

            <div>
              <p class="font-semibold">Model</p>
              <p>{{ selectedVehicle.model }}</p>
            </div>

            <div>
              <p class="font-semibold">Type</p>
              <p>{{ selectedVehicle.type }}</p>
            </div>

            <div>
              <p class="font-semibold">Price per Day</p>
              <p class="text-[#82B2C0] font-bold">
                Rp {{ selectedVehicle.price.toLocaleString('id-ID') }}
              </p>
            </div>
          </div>

          <div class="mt-3 pt-3 border-t">
            <p class="font-semibold">Grand Total</p>
            <p class="text-[#82B2C0] font-bold text-lg">
              Rp {{ totalPrice.toLocaleString('id-ID') }}
            </p>
          </div>
        </div>

      </div>

      <button type="submit" class="w-full bg-blue-600 text-white py-2 rounded mt-2">
        Update Booking
      </button>
    </form>
    <!-- Modal Konfirmasi -->
<div
  v-if="showConfirmModal"
  class="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
>
  <div class="bg-white p-6 rounded-lg shadow-lg w-96">
    <h3 class="text-lg font-bold mb-4">Konfirmasi Update</h3>
    <p>Apakah Anda yakin ingin mengubah booking ini?</p>

    <div class="flex justify-end gap-3 mt-6">
      <button
        @click="showConfirmModal = false"
        class="px-4 py-2 bg-gray-300 rounded"
      >
        Batal
      </button>

      <button
        @click="showConfirmModal = false; performUpdate()"
        class="px-4 py-2 bg-blue-600 text-white rounded"
      >
        Ya, Update
      </button>
    </div>
  </div>
</div>

  </div>
</template>
