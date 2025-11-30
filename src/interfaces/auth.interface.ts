export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  userId: string;
  username: string;
  email: string;
  role: string;
}

export interface BaseResponse<T> {
  status: number;
  message: string;
  data: T;
}
