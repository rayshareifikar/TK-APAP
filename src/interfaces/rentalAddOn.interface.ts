export interface RentalAddOn {
  id: string
  name: string
  price: number
}

export interface RentalAddOnRequest {
  name: string
  price: number
}

export interface RentalAddOnResponse {   // untuk getById, create
  data: RentalAddOn
  message?: string
}

export interface RentalAddOnListResponse {   // untuk getAll
  data: RentalAddOn[]
  message?: string
}
