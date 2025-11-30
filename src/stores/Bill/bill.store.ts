import { defineStore } from "pinia";
import { billService } from "@/services/bill.service";
import type {
  BillResponse,
  CreateBillRequest,
  OptionalCouponRequest
} from "@/interfaces/bill.interface";

export const useBillStore = defineStore("bill", {
  state: () => ({
    bills: [] as BillResponse[],
    currentBill: null as BillResponse | null,
    loading: false,
    error: "" as string,
  }),

  actions: {
    // ============================
    // GET ALL
    // ============================
    async fetchAll(params?: any) {
      this.loading = true;
      this.error = "";
      try {
        const res = await billService.getAll(params);
        this.bills = res.data?.data ?? [];      // << FIXED
      } catch (e: any) {
        this.error = e.response?.data?.message || e.message;
      } finally {
        this.loading = false;
      }
    },

    // ============================
    // GET BY CUSTOMER
    // ============================
    async fetchByCustomer(customerId: string, params?: any) {
      this.loading = true;
      this.error = "";
      try {
        const res = await billService.getByCustomer(customerId, params);
        this.bills = res.data?.data ?? [];      // << FIXED
      } catch (e: any) {
        this.error = e.response?.data?.message || e.message;
      } finally {
        this.loading = false;
      }
    },

    // ============================
    // GET BY SERVICE NAME
    // ============================
    async fetchByService(serviceName: string, params?: any) {
      this.loading = true;
      this.error = "";
      try {
        const res = await billService.getByService(serviceName, params);
        this.bills = res.data?.data ?? [];      // << FIXED
      } catch (e: any) {
        this.error = e.response?.data?.message || e.message;
      } finally {
        this.loading = false;
      }
    },

    // ============================
    // GET DETAIL
    // ============================
    async fetchDetail(id: string) {
      this.loading = true;
      this.error = "";
      try {
        const res = await billService.getById(id);
        this.currentBill = res.data?.data ?? null;   // << FIXED
      } catch (e: any) {
        this.error = e.response?.data?.message || e.message;
      } finally {
        this.loading = false;
      }
    },

    // ============================
    // CREATE BILL
    // ============================
    async createBill(payload: CreateBillRequest): Promise<BillResponse> {
      this.loading = true;
      this.error = "";
      try {
        const res = await billService.create(payload);
        const created = res.data?.data;     // << FIXED

        if (!created) throw new Error("Response dari API tidak valid");

        this.bills.push(created);
        return created;
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message;
        throw err;
      } finally {
        this.loading = false;
      }
    },

    // ============================
    // PAY BILL
    // ============================
    async payBill(billId: string, payload?: OptionalCouponRequest): Promise<BillResponse> {
      this.loading = true;
      this.error = "";
      try {
        const res = await billService.payBill(billId, payload);
        const updated = res.data;    // << FIXED

        this.currentBill = updated;

        const idx = this.bills.findIndex((b) => b.id === billId);
        if (idx !== -1) this.bills[idx] = updated;

        return updated;
      } catch (e: any) {
        this.error = e.response?.data?.message || e.message;
        throw e;
      } finally {
        this.loading = false;
      }
    },
  },
});
