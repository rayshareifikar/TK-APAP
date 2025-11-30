export interface RentalVendor {
  id: number
  name: string
  email: string
  phone: string
  listOfLocations: string[]
  createdAt: string
  updatedAt: string
}

export interface RentalVendorRequest {
  name: string
  email: string
  phone: string
  listOfLocations: string[]
}

export interface RentalVendorResponse {
  data: RentalVendor
  message?: string
}
