import axios from "axios";
import type { LoginRequest, BaseResponse, AuthResponse } from "@/interfaces/auth.interface";

const API_URL = "http://localhost:8081"; // sesuaikan dgn BE kamu

export const loginApi = async (payload: LoginRequest) => {
  const res = await axios.post<BaseResponse<AuthResponse>>(
    `${API_URL}/api/auth/login`,
    payload
  );
  return res.data.data;
};
