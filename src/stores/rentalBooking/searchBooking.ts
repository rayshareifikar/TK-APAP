import { defineStore } from 'pinia'

export const useSearchBookingStore = defineStore('searchBooking', {
  state: () => ({
    pickUpLocation: "",
    dropOffLocation: "",
    pickUpTime: "",
    dropOffTime: "",
    capacityNeeded: 0,
    transmissionNeeded: "Automatic",
    includeDriver: false
  })
})
