import api from "@/plugins/api";
import type {
  CreateMaintenanceRecordRequest,
  UpdateMaintenanceRecordRequest,
  MaintenanceRecordResponse,
} from '@/interfaces/maintenanceRecord.interface'

// const BASE_URL = import.meta.env.VITE_API_BASE || "http://2306208426-be.hafizmuh.site/api/maintenance";
const BASE_URL = import.meta.env.VITE_API_BASE || "http://localhost:8080/api/maintenance";

export const maintenanceService = {
  async getAll(): Promise<MaintenanceRecordResponse[]> {
    const res = await api.get(`${BASE_URL}`)
    return res.data.data
  },

  async getById(id: string): Promise<MaintenanceRecordResponse> {
    const res = await api.get(`${BASE_URL}/${id}`)
    return res.data.data
  },


  async createMaintenanceRecord(payload: CreateMaintenanceRecordRequest): Promise<MaintenanceRecordResponse> {
    const res = await api.post(`${BASE_URL}/create`, payload)
    return res.data.data
  },

  async update(payload: UpdateMaintenanceRecordRequest): Promise<MaintenanceRecordResponse> {
    const res = await api.put(`${BASE_URL}/update`, payload, {
      headers: { "Content-Type": "application/json" },
    })
    return res.data
  },


  async delete(id: string): Promise<void> {
    await api.delete(`${BASE_URL}/${id}/delete`)
  },
}
