<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { toast } from "vue-sonner";
import { rentalBookingService } from "@/services/rentalBooking.service";
import type { RentalBooking } from "@/interfaces/rentalBooking.interface";
import api from "@/plugins/api";

const router = useRouter();
const route = useRoute();
const bookingId = route.params.id as string;
const showConfirmModal = ref(false);

const addOns = ref<any[]>([]);
const selectedAddOns = ref<string[]>([]);
const loading = ref(false);
const errorMessage = ref<string>('')

const fetchAddOns = async () => {
  try {
    const res = await api.get(import.meta.env.VITE_API_URL + "/addons");
    addOns.value = res.data || [];
  } catch (err: any) {
    console.error(err)

    const msg =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      "Gagal memuat data add on."

    alert(msg)
  }
};

const fetchBooking = async () => {
  loading.value = true;
  try {
    const booking: RentalBooking = await rentalBookingService.getById(bookingId);
    selectedAddOns.value = booking.addOnIds || [];
  } catch (err: any) {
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
};

const performUpdateAddOns = async () => {
  try {
    await rentalBookingService.updateAddOns({
      id: bookingId,
      addOnIds: selectedAddOns.value,
    });

    toast.success("Add-ons berhasil diperbarui!");
    router.push(`/bookings/${bookingId}`);
  } catch (err: any) {
    console.error("UPDATE ERROR:", err.response?.data);

    const errorMessage =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.response?.data?.errors ||
      "Gagal update add-ons";

    toast.error(`Error: ${errorMessage}`);
  } finally {
    showConfirmModal.value = false;
  }
};


const goBack = () => router.back();

onMounted(() => {
  fetchAddOns();
  fetchBooking();
});
</script>

<template>
  <div class="max-w-xl mx-auto mt-24 bg-white shadow-lg rounded-2xl p-8">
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

    <h1 class="text-xl font-bold mb-4 text-gray-800">Update Add-Ons</h1>

    <div v-if="loading">Loading...</div>

    <div v-else class="space-y-3">
      <div
        v-for="a in addOns"
        :key="a.id"
        class="flex justify-between items-center border rounded-lg p-3 cursor-pointer hover:bg-gray-50"
      >
        <label class="flex items-center space-x-2 w-full cursor-pointer">
          <input type="checkbox" :value="a.id" v-model="selectedAddOns" class="h-4 w-4" />
          <span class="text-gray-700">{{ a.name }}</span>
        </label>
        <span class="text-[#82B2C0] font-semibold">Rp {{ a.price.toLocaleString("id-ID") }}</span>
      </div>

      <div class="flex justify-between mt-6">
        <button
          type="button"
          @click="goBack"
          class="px-5 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
        >
          Previous
        </button>
        <button
          type="button"
          @click="showConfirmModal = true"
          class="px-5 py-2 bg-[#82B2C0] text-white rounded-lg hover:bg-green-700"
        >
          Save
        </button>


      </div>
    </div>
    <!-- Confirm Modal -->
<div
  v-if="showConfirmModal"
  class="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
>
  <div class="bg-white p-6 rounded-xl shadow-lg w-80">
    <h3 class="text-lg font-semibold mb-4 text-gray-800">
      Konfirmasi Perubahan Add-Ons
    </h3>

    <p class="text-gray-700 mb-6">
      Apakah kamu yakin ingin memperbarui add-ons untuk booking ini?
    </p>

    <div class="flex justify-end space-x-3">
      <button
        class="px-4 py-2 rounded border border-gray-300 hover:bg-gray-100"
        @click="showConfirmModal = false"
      >
        Batal
      </button>

      <button
        class="px-4 py-2 rounded bg-[#82B2C0] text-white hover:bg-[#6fa2b1]"
        @click="performUpdateAddOns"
      >
        Ya, Update
      </button>
    </div>
  </div>
</div>

  </div>
</template>
