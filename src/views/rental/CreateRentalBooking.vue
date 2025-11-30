<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import api from "@/plugins/api";
import { toast } from "vue-sonner";

interface Vehicle {
  id: string;
  brand: string;
  model: string;
  type: string;
  status: string;
  capacity: number;
  transmission: string;
  location: string;
  price: number;
}

interface BookingForm {
  includeDriver: boolean;
  pickUpLocation: string;
  dropOffLocation: string;
  pickUpTime: string;
  dropOffTime: string;
  capacityNeeded: number;
  transmissionNeeded: string;
}

const router = useRouter();

const availableLocations = ref<string[]>([]);
const vehicles = ref<Vehicle[]>([]);
const selectedVehicle = ref<Vehicle | null>(null);
const loading = ref(false);

const form = ref<BookingForm>({
  includeDriver: false,
  pickUpLocation: "",
  dropOffLocation: "",
  pickUpTime: "",
  dropOffTime: "",
  capacityNeeded: 1,
  transmissionNeeded: "Manual",
});

const errorMessage = ref<string>("");

onMounted(async () => {
  try {
    const res = await api.get<string[]>(
      import.meta.env.VITE_API_URL + "/locations"
    )
    availableLocations.value = res.data || [];
  } catch {
    toast.error("Gagal memuat lokasi");
  }
});

const searchVehicles = async () => {
  try {
    loading.value = true;
    const res = await api.get<{ data: Vehicle[] }>(
      import.meta.env.VITE_API_URL + "/vehicles/available"
    );
    vehicles.value = (res.data.data || []).filter((v: Vehicle) => {
      return (
        v.status === "Available" &&
        v.capacity >= form.value.capacityNeeded &&
        v.transmission === form.value.transmissionNeeded &&
        v.location === form.value.pickUpLocation
      );
    });

    if (vehicles.value.length === 0) {
      toast.error("Vehicle tidak ditemukan");
    }
  } catch {
    toast.error("Gagal memuat kendaraan");
  } finally {
    loading.value = false;
  }
};

const totalPrice = computed(() => {
  if (!selectedVehicle.value) return 0;
  const pickUp = new Date(form.value.pickUpTime);
  const dropOff = new Date(form.value.dropOffTime);
  const days = Math.max((dropOff.getTime() - pickUp.getTime()) / (1000 * 60 * 60 * 24), 1);
  return selectedVehicle.value.price * days;
});

const proceedToAddOns = () => {
  if (!selectedVehicle.value) {
    toast.error("Pilih kendaraan dulu");
    return;
  }

  const toWIB = (dateTimeLocal: string) => (dateTimeLocal ? dateTimeLocal + ":00+07:00" : "");

  const payload = {
    ...form.value,
    pickUpTime: toWIB(form.value.pickUpTime),
    dropOffTime: toWIB(form.value.dropOffTime),
    vehicleId: selectedVehicle.value.id,
    totalPrice: totalPrice.value,
  };

  localStorage.setItem("pendingBooking", JSON.stringify(payload));
  router.push("/select-addons");
};
</script>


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

    <h2 class="text-2xl font-bold mb-6 text-gray-800">Create a New Booking</h2>

    <form @submit.prevent="proceedToAddOns" class="space-y-5">
      <label class="flex items-center space-x-2">
        <input type="checkbox" v-model="form.includeDriver" />
        <span>Include Driver?</span>
      </label>

      <div>
        <p class="font-semibold text-gray-700 mb-2">Pick-up & Drop-off Location</p>
        <div class="flex gap-4">
          <select v-model="form.pickUpLocation" class="flex-1 border rounded-lg p-2" required>
            <option value="" disabled>Pick-up Location</option>
            <option v-for="loc in availableLocations" :key="loc" :value="loc">{{ loc }}</option>
          </select>
          <select v-model="form.dropOffLocation" class="flex-1 border rounded-lg p-2" required>
            <option value="" disabled>Drop-off Location</option>
            <option v-for="loc in availableLocations" :key="loc + '-drop'" :value="loc">{{ loc }}</option>
          </select>
        </div>
      </div>

      <div>
        <p class="font-semibold text-gray-700 mb-2">Pick-up & Drop-off Time</p>
        <div class="flex gap-4">
          <input type="datetime-local" v-model="form.pickUpTime" class="flex-1 border rounded-lg p-2" required />
          <input type="datetime-local" v-model="form.dropOffTime" class="flex-1 border rounded-lg p-2" required />
        </div>
      </div>

      <div>
        <p class="font-semibold text-gray-700 mb-2">Capacity Needed</p>
        <input
          type="number"
          v-model="form.capacityNeeded"
          min="1"
          placeholder="Capacity Needed"
          class="w-full border rounded-lg p-2"
        />
      </div>

      <div>
        <p class="font-semibold text-gray-700 mb-2">Transmission</p>
        <div class="flex items-center justify-around border rounded-lg p-2">
          <label class="flex items-center gap-2">
            <input
              type="radio"
              value="Manual"
              v-model="form.transmissionNeeded"
              class="accent-[#82B2C0]"
            />
            <span>Manual</span>
          </label>

          <label class="flex items-center gap-2">
            <input
              type="radio"
              value="Automatic"
              v-model="form.transmissionNeeded"
              class="accent-[#82B2C0]"
            />
            <span>Automatic</span>
          </label>
        </div>
      </div>

      <button
        type="button"
        @click="searchVehicles"
        class="w-full bg-[#82B2C0] text-white px-3 py-2 rounded"
      >
        Search for Vehicles
      </button>

      <div v-if="loading">Loading...</div>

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


        <button
          type="submit"
          class="w-full bg-blue-600 text-white px-3 py-2 rounded mt-2"
        >
          Proceed to Add-ons
        </button>
      </div>

      <p v-if="errorMessage" class="text-red-600 font-medium pt-2">{{ errorMessage }}</p>
    </form>
  </div>
</template>
