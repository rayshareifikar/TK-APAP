<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { toast } from 'vue-sonner';
import { useRentalBookingStore } from '@/stores/rentalBooking/rentalbooking.store';
import { rentalBookingService } from '@/services/rentalBooking.service';
import { vehicleService } from '@/services/vehicle.service';

interface Booking {
  id: string;
  status: string;
  pickUpTime: string;
  dropOffTime: string;
  vehicleId: string;
  vehicle?: Vehicle;
}

interface Vehicle {
  id: string;
  status: string;
  location: string;
}

const route = useRoute();
const router = useRouter();
const bookingStore = useRentalBookingStore();

const booking = ref<Booking | null>(null);
const newStatus = ref<string>('');
const loading = ref(false);
const errorMessage = ref<string>('');
const showConfirmModal = ref(false);

const allStatusOptions = ['Upcoming', 'Ongoing', 'Done'];

onMounted(async () => {
  try {
    const id = route.params.id as string;
    booking.value = await rentalBookingService.getById(id);
    newStatus.value = booking.value.status;

    const vehicle = await vehicleService.getVehicleById(booking.value.vehicleId);
    booking.value.vehicle = vehicle;
  } catch (err: any) {
  console.error(err)

  const msg =
    err.response?.data?.message ||
    err.response?.data?.error ||
    err.message ||
    "Gagal memuat data booking."

  alert(msg)
}
});

const validateStatusChange = (): string | null => {
  if (!booking.value) return 'Data booking tidak ditemukan.';

  const now = new Date();
  const pickup = new Date(booking.value.pickUpTime);
  const dropoff = new Date(booking.value.dropOffTime);
  const vehicle = booking.value.vehicle;

  if (!vehicle) return 'Data kendaraan tidak ditemukan.';

  if (booking.value.status === 'Upcoming' && newStatus.value === 'Ongoing') {
    if (now < pickup) return 'Belum memasuki waktu pengambilan kendaraan.';
    if (now > dropoff)
      return 'Waktu pengembalian kendaraan sudah terlewati. Pesanan tidak bisa diubah menjadi Ongoing.';
  }

  if (booking.value.status === 'Done') {
    return 'Pesanan sudah selesai. Tidak bisa mengubah status lagi.';
  }

  return null;
};

const performUpdateStatus = async () => {
  errorMessage.value = validateStatusChange() ?? '';

  if (errorMessage.value) {
    toast.error(errorMessage.value);
    return;
  }

  try {
    loading.value = true;
    await bookingStore.updateStatus({
      id: booking.value!.id,
      newStatus: newStatus.value,
    });
    toast.success('Status berhasil diperbarui!');
    router.push('/bookings');
  } catch (err: any) {
    console.error(err);
    toast.error(err?.response?.data?.message || 'Gagal update status');
  } finally {
    loading.value = false;
    showConfirmModal.value = false;
  }
};
</script>


<template>
  <div class="max-w-lg mx-auto mt-24 bg-white shadow-lg rounded-2xl p-6">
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
    <h2 class="text-2xl font-bold text-[#82B2C0] mb-4">Update Booking Status</h2>

    <div v-if="booking" class="space-y-3">
      <p><strong>ID:</strong> {{ booking.id }}</p>
      <p><strong>Status saat ini:</strong> {{ booking.status }}</p>

      <label for="status" class="block font-medium mt-2">Pilih Status Baru:</label>
      <select
        id="status"
        v-model="newStatus"
        class="border rounded-lg p-2 w-full focus:ring-2 focus:ring-[#82B2C0]"
      >
        <option v-for="status in allStatusOptions" :key="status" :value="status">
          {{ status }}
        </option>
      </select>

      <p v-if="errorMessage" class="text-red-600 text-sm mt-2">
        {{ errorMessage }}
      </p>

      <button
        @click="showConfirmModal = true"
        :disabled="loading"
        class="mt-4 w-full bg-[#82B2C0] text-white py-2 rounded hover:bg-[#6fa2b1]"
      >
        {{ loading ? 'Updating...' : 'Update Status' }}
      </button>
    </div>

    <p v-else class="text-gray-600 text-center mt-4">Memuat data booking...</p>
    <!-- Confirm Modal -->
    <div
      v-if="showConfirmModal"
      class="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
    >
      <div class="bg-white p-6 rounded-xl shadow-lg w-80">
        <h3 class="text-lg font-semibold mb-4 text-gray-800">Konfirmasi Perubahan Status</h3>
        <p class="text-gray-700 mb-6">
          Apakah kamu yakin ingin mengubah status booking menjadi
          <strong>{{ newStatus }}</strong
          >?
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
            @click="performUpdateStatus"
          >
            Ya, Update
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
