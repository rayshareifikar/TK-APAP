export interface Vehicle {
  id: string;
  rentalVendorId: string;
  rentalVendorName: string;
  type: string;
  brand: string;
  model: string;
  productionYear: number;
  location: string;
  licensePlate: string;
  capacity: number;
  transmission: string;
  fuelType: string;
  price: number;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleRequest {
  id?: string;
  rentalVendorId: string;
  type: string;
  brand: string;
  model: string;
  productionYear: number;
  location: string;
  licensePlate: string;
  capacity: number;
  transmission: string;
  fuelType: string;
  price: number;
  status?: string;
}

