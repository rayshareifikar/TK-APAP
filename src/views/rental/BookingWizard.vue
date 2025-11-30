<template>
  <div>
    <component
      :is="currentStepComponent"
      v-model="bookingData"
      @next="goNext"
      @prev="goPrev"
      @submit="submitBooking"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import StepGeneral from "./CreateRentalBooking.vue";
import StepAddOns from "./CreateRentalBookingAddOn.vue";
import axios from "axios";

interface BookingData {
  vehicleId: string;
  pickUpTime: string;
  dropOffTime: string;
  includeDriver: boolean;
  capacityNeeded: number;
  transmissionNeeded: string;
  pickUpLocation: string;
  dropOffLocation: string;
  addOnIds: string[];
}

const steps = [StepGeneral, StepAddOns];
const stepIndex = ref(0);

const bookingData = ref<BookingData>({
  vehicleId: "",
  pickUpTime: "",
  dropOffTime: "",
  includeDriver: false,
  capacityNeeded: 1,
  transmissionNeeded: "Manual",
  pickUpLocation: "",
  dropOffLocation: "",
  addOnIds: []
});

const currentStepComponent = computed(() => steps[stepIndex.value]);

function goNext() {
  if (stepIndex.value < steps.length - 1) stepIndex.value++;
}

function goPrev() {
  if (stepIndex.value > 0) stepIndex.value--;
}

async function submitBooking() {
  try {
    const token = localStorage.getItem("token");

    const res = await axios.post(
      "http://localhost:8080/api/bookings/create",
      bookingData.value,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );
    // const res = await axios.post("http://2306208426-be.hafizmuh.site/api/bookings/create", bookingData.value);

    alert("Booking berhasil dibuat! ID: " + res.data.data.id);
    stepIndex.value = 0;
    bookingData.value = {
      vehicleId: "",
      pickUpTime: "",
      dropOffTime: "",
      includeDriver: false,
      capacityNeeded: 1,
      transmissionNeeded: "Manual",
      pickUpLocation: "",
      dropOffLocation: "",
      addOnIds: []
    };
  } catch (err: any) {
    alert("Gagal membuat booking: " + err.response?.data?.message || err.message);
  }
}
</script>
