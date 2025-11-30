import api from "@/plugins/api";
import type { RentalAddOnListResponse } from "@/interfaces/rentalAddOn.interface"

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080/api/addons"
// const API_BASE = import.meta.env.VITE_API_BASE || "http://2306208426-be.hafizmuh.site/api/addons"

export const rentalAddOnService = {
  async getAll(): Promise<RentalAddOnListResponse> {
    const { data } = await api.get(`${API_BASE}`)
    return data
  }
}
