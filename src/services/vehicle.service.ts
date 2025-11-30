import api from "@/plugins/api";
import type { Vehicle, VehicleRequest } from '@/interfaces/vehicle.interface';

const API_BASE_URL = import.meta.env.VITE_API_URL + '/vehicles';

export const getAllVehicles = async (type?: string, keyword?: string): Promise<Vehicle[]> => {
  const params: Record<string, string> = {};
  if (type) params.type = type;
  if (keyword) params.keyword = keyword;

  const response = await api.get(API_BASE_URL, {
      params,
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      }
    });
  return response.data;
};

export const getVehicleById = async (id: string): Promise<Vehicle> => {
  const response = await api.get(`${API_BASE_URL}/${id}`);
  return response.data.data;
};

export const createVehicle = async (vehicleData: VehicleRequest): Promise<Vehicle> => {
  const response = await api.post(`${API_BASE_URL}/create`, vehicleData);
  return response.data;
};

export const updateVehicle = async (vehicleData: VehicleRequest): Promise<Vehicle> => {
  if (!vehicleData.id) throw new Error('Vehicle ID is required for update');
  const response = await api.put(`${API_BASE_URL}/update`, vehicleData);
  return response.data;
};

export const deleteVehicle = async (id: string): Promise<Vehicle> => {
  const response = await api.delete(`${API_BASE_URL}/${id}/delete`);
  return response.data;
};

export const vehicleService = {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle
};
