// ===============================
// REQUEST DTOs
// ===============================

// BillCallBackRestDto
export interface BillCallBackRequest {
  serviceReferenceId: string;
  serviceName: string;
  status: string;
}

// CreateBillRestDto
export interface CreateBillRequest {
  customerId: string; // UUID
  serviceName: string;
  serviceReferenceId?: string; // optional
  description: string;
  amount: number;
}

// OptionalCouponRestDto
export interface OptionalCouponRequest {
  couponCode?: string; // optional
}

// ===============================
// RESPONSE DTOs
// ===============================

// BillResponseRestDto
export interface BillResponse {
  id: string;              // UUID
  customerId: string;      // UUID

  serviceName: string;
  serviceReferenceId: string;

  description: string;

  amount: number;
  status: number;

  createdDate: string;         // ISO string from backend
  updatedDate: string;
  paymentTimestamp: string | null;
}
