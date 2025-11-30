// maintenanceRecord.interface.ts

export interface CreateMaintenanceRecordRequest {
  vehicleId: string
  rentalVendorId: number
  serviceDate: string // ISO string date (e.g. "2025-11-23")
  description: string
  cost: number
  vendorNote?: string
  status?: string
}

export interface UpdateMaintenanceRecordRequest {
  id: string // UUID
  vehicleId: string
  rentalVendorId: number
  serviceDate: string
  description: string
  cost: number
  vendorNote?: string | null;  
  status?: string | null;
}

export interface MaintenanceRecordResponse {
  id: string
  vehicleId: string
  rentalVendorId: number
  serviceDate: string
  description: string
  cost: number
  vendorNote?: string
  status: string

  createdAt?: string
  updatedAt?: string
  deletedAt?: string
}
