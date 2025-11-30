import { defineStore } from 'pinia'
import { maintenanceService } from '@/services/maintenanceRecord.service'
import type {
  MaintenanceRecordResponse,
  CreateMaintenanceRecordRequest,
  UpdateMaintenanceRecordRequest,
} from '@/interfaces/maintenanceRecord.interface'

export const useMaintenanceStore = defineStore('maintenance', {
  state: () => ({
    records: [] as MaintenanceRecordResponse[],
    selectedRecord: null as MaintenanceRecordResponse | null,
    loading: false,
    error: '' as string,
  }),

  actions: {
    // Fetch all records
    async fetchAll() {
      this.loading = true
      this.error = ''
      try {
        this.records = await maintenanceService.getAll()
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message
      } finally {
        this.loading = false
      }
    },

    // Fetch single record by ID
    async fetchById(id: string) {
      this.loading = true
      this.error = ''
      try {
        this.selectedRecord = await maintenanceService.getById(id)
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message
      } finally {
        this.loading = false
      }
    },

    // Create a new maintenance record
    async create(payload: CreateMaintenanceRecordRequest) {
      this.loading = true
      this.error = ''
      try {
        const created = await maintenanceService.createMaintenanceRecord(payload)
        this.records.push(created)
        return created
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    // Update an existing maintenance record
    async update(payload: UpdateMaintenanceRecordRequest) {
      this.loading = true
      this.error = ''
      try {
        const updated = await maintenanceService.update(payload)

        // Update local state
        const idx = this.records.findIndex((r) => r.id === updated.id)
        if (idx !== -1) this.records[idx] = updated

        if (this.selectedRecord?.id === updated.id) {
          this.selectedRecord = updated
        }

        return updated
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },

    // Delete a maintenance record
    async deleteRecord(id: string) {
      this.loading = true
      this.error = ''
      try {
        await maintenanceService.delete(id)
        this.records = this.records.filter((r) => r.id !== id)

        // Reset selected record if deleted
        if (this.selectedRecord?.id === id) this.selectedRecord = null
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message
        throw err
      } finally {
        this.loading = false
      }
    },
  },
})
