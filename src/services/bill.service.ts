import api from "@/plugins/api";
import type {
  // CreateBillRequest,
  BillResponse,
  OptionalCouponRequest,
  CreateBillRequest
} from "@/interfaces/bill.interface";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080/api/bill"
// const API_BASE = import.meta.env.VITE_API_BASE || "http://2306208426-be.hafizmuh.site/api/bill";

class BillService {
  // POST: Create Bill for specific service
  // create(
  //       serviceName: string,
  //       serviceReferenceId: string,
  //       amount: number,
  //       customerId: string
  //   ) {
  //       // 1. Buat payload CreateBillRequest
  //       const payload: CreateBillRequest = {
  //           customerId: customerId,
  //           serviceName: serviceName,
  //           serviceReferenceId: serviceReferenceId,
  //           description: `Payment for ${serviceName} ID: ${serviceReferenceId}`, // Deskripsi
  //           amount: amount
  //       };

  //       // 2. Panggil endpoint Backend yang benar: POST /api/bill/create
  //       // Perhatikan tipe kembalian adalah BillResponse tunggal.
  //       return api.post<BillResponse>("/api/bill/create", payload);
  //   }
    async create(payload: CreateBillRequest) {
        // Mengembalikan seluruh objek response dari api.post
        return api.post<BillResponse>(`${API_BASE}/create`, payload);
      }



  // GET: get all bills with filters
  getAll(params?: {
    customerId?: string;
    serviceName?: string;
    status?: number;
    sortBy?: string;
    sortDir?: string;
  }) {
    return api.get<BillResponse[]>(`${API_BASE}`, { params });
  }

  // GET: by customer
  getByCustomer(customerId: string, params?: any) {
    return api.get<BillResponse[]>(`${API_BASE}/customer`, {
      params,
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      }
    });
  }


  // GET: by service name
  getByService(serviceName: string, params?: { status?: number; customerId?: string }) {
    return api.get<BillResponse[]>(`${API_BASE}/service/${serviceName}`, { params });
  }

  // GET: detail
  getById(id: string) {
    return api.get<BillResponse>(`${API_BASE}/${id}`);
  }

  // POST: pay bill
  payBill(billId: string, payload?: OptionalCouponRequest) {
    return api.post<BillResponse>(`${API_BASE}/${billId}/pay`, 
      payload ?? {}, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      }
    }
    );
  }
}

export const billService = new BillService();
