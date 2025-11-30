<!-- <template>
  <div v-if="show" class="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
    <div class="bg-white rounded-xl shadow-lg w-11/12 max-w-lg p-6 relative">
      <h2 class="text-xl font-bold mb-4">Edit Booking</h2>

      <form @submit.prevent="submitUpdate">
        <div class="mb-3">
          <label class="block font-semibold">Pick-Up Location</label>
          <input v-model="form.pickUpLocation" type="text" class="w-full border rounded px-3 py-1" />
        </div>

        <div class="mb-3">
          <label class="block font-semibold">Drop-Off Location</label>
          <input v-model="form.dropOffLocation" type="text" class="w-full border rounded px-3 py-1" />
        </div>

        <div class="mb-3">
          <label class="block font-semibold">Pick-Up Time</label>
          <input v-model="form.pickUpTime" type="datetime-local" class="w-full border rounded px-3 py-1" />
        </div>

        <div class="mb-3">
          <label class="block font-semibold">Drop-Off Time</label>
          <input v-model="form.dropOffTime" type="datetime-local" class="w-full border rounded px-3 py-1" />
        </div>

        <div class="mb-3">
          <label class="block font-semibold">Include Driver?</label>
          <input type="checkbox" v-model="form.includeDriver" />
        </div>

        <div class="mb-3">
          <label class="block font-semibold">Add-Ons</label>
          <div v-for="addon in availableAddOns" :key="addon.id" class="flex items-center gap-2">
            <input type="checkbox" :value="addon.id" v-model="form.addOnIds" />
            <span>{{ addon.name }} (Rp {{ addon.price.toLocaleString('id-ID') }})</span>
          </div>
        </div>

        <div class="flex justify-end gap-3 mt-4">
          <button type="button" @click="closeModal" class="px-4 py-2 bg-gray-400 text-white rounded">Cancel</button>
          <button type="submit" class="px-4 py-2 bg-green-500 text-white rounded">Save</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue';
import { useRentalBookingStore } from '@/stores/rentalBooking/rentalbooking.store';

interface AddOn {
  id: string;
  name: string;
  price: number;
}

const props = defineProps<{
  bookingId: string;
  show: boolean;
}>();
const emit = defineEmits(['update:show']);

const store = useRentalBookingStore();
const form = reactive({
  pickUpLocation: '',
  dropOffLocation: '',
  pickUpTime: '',
  dropOffTime: '',
  includeDriver: false,
  addOnIds: [] as string[]
});

const availableAddOns: AddOn[] = [
  { id: 'A1', name: 'GPS', price: 50000 },
  { id: 'A2', name: 'Child Seat', price: 75000 },
  { id: 'A3', name: 'Extra Insurance', price: 100000 },
];

watch(() => props.bookingId, async (newId) => {
  if (newId) {
    const booking = await store.fetchBookingById(newId);
    if (booking) {
      form.pickUpLocation = booking.pickUpLocation;
      form.dropOffLocation = booking.dropOffLocation;
      form.pickUpTime = new Date(booking.pickUpTime).toISOString().slice(0,16);
      form.dropOffTime = new Date(booking.dropOffTime).toISOString().slice(0,16);
      form.includeDriver = booking.includeDriver;
      form.addOnIds = [...booking.addOnIds];
    }
  }
});

const closeModal = () => emit('update:show', false);

const submitUpdate = async () => {
  if (!props.bookingId) return;

  await store.updateBookingDetails({
    id: props.bookingId,
    pickUpLocation: form.pickUpLocation,
    dropOffLocation: form.dropOffLocation,
    pickUpTime: new Date(form.pickUpTime),
    dropOffTime: new Date(form.dropOffTime),
    includeDriver: form.includeDriver
  });

  await store.updateAddOns({
    id: props.bookingId,
    addOnIds: form.addOnIds
  });

  closeModal();
};
</script>

<style scoped>
/* Optional: scrollbar hide & center modal */
</style> -->
