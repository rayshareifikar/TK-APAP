export interface RentalBooking {
  id: string
  vehicleId?: string
  pickUpLocation: string
  dropOffLocation: string
  pickUpTime: string
  dropOffTime: string
  includeDriver: boolean
  capacityNeeded: number
  transmissionNeeded: string
  addOnIds: string[]
  status: string
  totalPrice: number
  createdAt: string
  updatedAt: string
  customerId: string
}
export interface RentalBookingResponse {
  id: string
  vehicleId: string
  pickUpLocation: string
  dropOffLocation: string
  pickUpTime: string
  dropOffTime: string
  includeDriver: boolean
  capacityNeeded: number
  transmissionNeeded: string
  addOnIds: string[]
  status: string
  createdAt: string
  updatedAt: string
  totalPrice: number
  customerId: string
  billId: string | null;
}

export interface CreateRentalBookingRequest {
  vehicleId?: string
  pickUpTime: string
  dropOffTime: string
  pickUpLocation: string
  dropOffLocation: string
  capacityNeeded?: number
  transmissionNeeded?: string
  includeDriver?: boolean
  addOnIds?: string[]
  customerId: string
}

export interface UpdateBookingDetailsRequest {
  id: string
  vehicleId?: string
  pickUpTime?: string
  dropOffTime?: string
  pickUpLocation?: string
  dropOffLocation?: string
  capacityNeeded?: number
  transmissionNeeded?: string
  includeDriver?: boolean
  totalPrice?: number
  customerId: string
}

export interface UpdateAddOnsRequest {
  id: string
  addOnIds: string[]
}

export interface UpdateBookingStatusRequest {
  id: string
  newStatus: string
}
