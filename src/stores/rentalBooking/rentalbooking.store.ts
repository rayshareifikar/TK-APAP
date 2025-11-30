import { defineStore } from "pinia";
import { ref } from "vue";
import { rentalBookingService } from "@/services/rentalBooking.service";
import type { RentalBookingResponse, UpdateBookingDetailsRequest, UpdateAddOnsRequest, UpdateBookingStatusRequest } from "@/interfaces/rentalBooking.interface";

export const useRentalBookingStore = defineStore("rentalBookingStore", () => {
  const bookings = ref<RentalBookingResponse[]>([]);
  const loading = ref(false);

  async function fetchBookings() {
    loading.value = true;
    try {
      bookings.value = await rentalBookingService.getAll();
    } finally {
      loading.value = false;
    }
  }

  async function updateBookingDetails(payload: UpdateBookingDetailsRequest) {
    loading.value = true;
    try {
      const updatedBooking = await rentalBookingService.updateDetails(payload);
      const index = bookings.value.findIndex(b => b.id === updatedBooking.id);
      if (index !== -1) bookings.value[index] = updatedBooking;
      return updatedBooking;
    } finally {
      loading.value = false;
    }
  }

  async function updateAddOns(payload: UpdateAddOnsRequest) {
    loading.value = true;
    try {
      const updatedBooking = await rentalBookingService.updateAddOns(payload);
      const index = bookings.value.findIndex(b => b.id === updatedBooking.id);
      if (index !== -1) bookings.value[index] = updatedBooking;
      return updatedBooking;
    } finally {
      loading.value = false;
    }
  }

  async function updateStatus(payload: UpdateBookingStatusRequest) {
    loading.value = true;
    try {
      const updatedBooking = await rentalBookingService.updateStatus(payload);
      const index = bookings.value.findIndex(b => b.id === updatedBooking.id);
      if (index !== -1) bookings.value[index] = updatedBooking;
      return updatedBooking;
    } finally {
      loading.value = false;
    }
  }

  return { bookings, loading, fetchBookings, updateBookingDetails, updateAddOns, updateStatus };
});
