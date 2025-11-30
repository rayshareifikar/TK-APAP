import api from "@/plugins/api";
import type { RentalBookingResponse, CreateRentalBookingRequest, UpdateBookingDetailsRequest, UpdateBookingStatusRequest, UpdateAddOnsRequest } from "@/interfaces/rentalBooking.interface";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080/api/bookings"
// const API_BASE = import.meta.env.VITE_API_BASE || "http://2306208426-be.hafizmuh.site/api/bookings";

export const rentalBookingService = {
  async getAll(): Promise<RentalBookingResponse[]> {
    const { data } = await api.get(`${API_BASE}`);
    return data.data;
  },

  async getById(id: string): Promise<RentalBookingResponse> {
    const { data } = await api.get(`${API_BASE}/${id}`);
    return data.data;
  },

  async create(payload: CreateRentalBookingRequest): Promise<RentalBookingResponse> {
    const { data } = await api.post(`${API_BASE}/create`, payload);
    return data.data;
  },

  async updateDetails(payload: UpdateBookingDetailsRequest): Promise<RentalBookingResponse> {
    const { data } = await api.put(`${API_BASE}/update-details`, payload);
    return data.data;
  },

  async updateStatus(payload: UpdateBookingStatusRequest): Promise<RentalBookingResponse> {
    const { data } = await api.put(`${API_BASE}/update-status`, payload);
    return data.data;
  },

  async updateAddOns(payload: UpdateAddOnsRequest): Promise<RentalBookingResponse> {
    const { data } = await api.put(`${API_BASE}/update-addons`, payload);
    return data.data;
  },

  async delete(id: string): Promise<void> {
    await api.delete(`${API_BASE}/${id}/delete`);
  },
};
