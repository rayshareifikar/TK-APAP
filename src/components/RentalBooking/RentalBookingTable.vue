<!-- <template>
  <div class="p-6 bg-white rounded-xl shadow-lg">
    <h2 class="text-2xl font-bold mb-4">Daftar Booking</h2>

    <table class="min-w-full divide-y divide-gray-200">
      <thead class="bg-gray-50">
        <tr>
          <th class="px-4 py-2 text-left">ID</th>
          <th class="px-4 py-2 text-left">Vehicle ID</th>
          <th class="px-4 py-2 text-left">Pick-Up</th>
          <th class="px-4 py-2 text-left">Drop-Off</th>
          <th class="px-4 py-2 text-left">Status</th>
          <th class="px-4 py-2 text-left">Total Price</th>
          <th class="px-4 py-2 text-left">Actions</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-gray-200">
        <tr v-for="booking in bookings" :key="booking.id">
          <td class="px-4 py-2">{{ booking.id }}</td>
          <td class="px-4 py-2">{{ booking.vehicleId }}</td>
          <td class="px-4 py-2">{{ formatDateTime(booking.pickUpTime) }}</td>
          <td class="px-4 py-2">{{ formatDateTime(booking.dropOffTime) }}</td>
          <td class="px-4 py-2 capitalize">{{ booking.status }}</td>
          <td class="px-4 py-2">Rp {{ formatCurrency(booking.totalPrice) }}</td>
          <td class="px-4 py-2 space-x-2">
            <button @click="viewDetail(booking)" class="bg-blue-500 text-white px-3 py-1 rounded">Detail</button>
            <button @click="editBooking(booking)" class="bg-green-500 text-white px-3 py-1 rounded">Update</button>
            <button @click="deleteBooking(booking.id)" class="bg-red-500 text-white px-3 py-1 rounded">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="loading" class="mt-4 text-gray-500">Loading...</div>
    <div v-if="error" class="mt-4 text-red-500">{{ error }}</div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRentalBookingStore } from '@/stores/rentalBooking/rentalbooking.store';
import type { RentalBooking } from '@/interfaces/rentalBooking.interface';
import { storeToRefs } from 'pinia';

const rentalBookingStore = useRentalBookingStore();
const { bookings, loading, error } = storeToRefs(rentalBookingStore);

onMounted(() => {
  rentalBookingStore.fetchBookings();
});

const formatDateTime = (date: string) => {
  return new Date(date).toLocaleString();
};

const formatCurrency = (value: number) => {
  return value.toLocaleString('id-ID', { minimumFractionDigits: 0 });
};

const viewDetail = (booking: RentalBooking) => {
  rentalBookingStore.fetchBookingById(booking.id);
};

const editBooking = (booking: RentalBooking) => {
  alert(`Edit booking ${booking.id} (implementasikan modal/edit form)`);
};

const deleteBooking = async (id: string) => {
  if (confirm('Apakah kamu yakin ingin menghapus booking ini?')) {
    await rentalBookingStore.deleteBooking(id);
  }
};
</script>

<style scoped>
table th, table td {
  text-align: left;
}
</style> -->
