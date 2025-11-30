import { defineStore } from 'pinia'
import api from "@/plugins/api"          // ⬅ pakai axios instance
import { AxiosError } from 'axios'
import { toast } from 'vue-sonner'
import type { Vehicle, VehicleRequest } from '@/interfaces/vehicle.interface'
import type { CommonResponseInterface } from '@/interfaces/common.response.interface'

const baseVehicleUrl = "/vehicles"        // ⬅ base URL cukup relatif

export const useVehicleStore = defineStore('vehicle', {
  state: () => ({
    vehicles: [] as Vehicle[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    extractErrorMessage(error: unknown): string {
      if (error instanceof AxiosError) {
        return (
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          'Terjadi kesalahan jaringan.'
        )
      }
      if (error instanceof Error) return error.message
      return 'Terjadi kesalahan yang tidak diketahui.'
    },

    async fetchVehicles(type?: string, keyword?: string) {
      this.loading = true
      this.error = null
      try {
        const response = await api.get<CommonResponseInterface<Vehicle[]>>(baseVehicleUrl, {
          params: { type, keyword },
        })

        this.vehicles = response.data.data || []

        if (this.vehicles.length === 0) {
          toast.warning('Data kendaraan kosong')
        } else {
          toast.success('Data kendaraan berhasil dimuat')
        }

        return this.vehicles
      } catch (error) {
        this.error = this.extractErrorMessage(error)
        toast.error(`Gagal memuat kendaraan: ${this.error}`)
        return []
      } finally {
        this.loading = false
      }
    },

    async getVehicleById(id: string): Promise<Vehicle | null> {
      this.loading = true
      this.error = null
      try {
        const response = await api.get<CommonResponseInterface<Vehicle>>(
          `${baseVehicleUrl}/${id}`
        )
        return response.data.data
      } catch (error) {
        this.error = this.extractErrorMessage(error)
        toast.error(`Gagal memuat detail kendaraan: ${this.error}`)
        return null
      } finally {
        this.loading = false
      }
    },

    async createVehicle(vehicleData: VehicleRequest): Promise<Vehicle | undefined> {
      this.loading = true
      this.error = null
      try {
        const response = await api.post<CommonResponseInterface<Vehicle>>(
          `${baseVehicleUrl}/create`,
          vehicleData,
        )

        if (response.status === 201 || response.status === 200) {
          const v = response.data.data
          this.vehicles.push(v)
          toast.success('Kendaraan berhasil ditambahkan')
          return v
        }
      } catch (error) {
        this.error = this.extractErrorMessage(error)
        toast.error(`Gagal menambahkan kendaraan: ${this.error}`)
      } finally {
        this.loading = false
      }
    },

    async updateVehicle(vehicleData: VehicleRequest): Promise<Vehicle | undefined> {
      this.loading = true
      this.error = null
      try {
        const response = await api.put<CommonResponseInterface<Vehicle>>(
          `${baseVehicleUrl}/update`,
          vehicleData,
        )

        if (response.status === 200) {
          const updated = response.data.data
          const idx = this.vehicles.findIndex((v) => v.id === updated.id)
          if (idx !== -1) this.vehicles[idx] = updated
          toast.success('Kendaraan berhasil diperbarui')
          return updated
        }
      } catch (error) {
        this.error = this.extractErrorMessage(error)
        toast.error(`Gagal memperbarui kendaraan: ${this.error}`)
      } finally {
        this.loading = false
      }
    },

    async deleteVehicle(id: string) {
      this.loading = true
      this.error = null
      try {
        const response = await api.delete<CommonResponseInterface<Vehicle>>(
          `${baseVehicleUrl}/${id}/delete`,
        )

        if (response.status === 200) {
          this.vehicles = this.vehicles.filter((v) => v.id !== id)
          toast.success('Kendaraan berhasil dihapus')
        }
      } catch (error) {
        this.error = this.extractErrorMessage(error)
        toast.error(`Gagal menghapus kendaraan: ${this.error}`)
      } finally {
        this.loading = false
      }
    },
  },
})
