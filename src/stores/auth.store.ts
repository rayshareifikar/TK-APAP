import { defineStore } from "pinia";
import { loginApi } from "@/services/auth.service";
import type { AuthResponse, LoginRequest } from "@/interfaces/auth.interface";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    token: localStorage.getItem("token") || "",
    user: JSON.parse(localStorage.getItem("user") || "null") as AuthResponse | null,
    loading: false,
    error: "",
  }),

  actions: {
    async login(payload: LoginRequest) {
      try {
        this.loading = true;
        this.error = "";

        const data = await loginApi(payload);

        this.token = data.token;
        this.user = data;

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data));

        return true;
      } catch (e: any) {
        this.error =
          e.response?.data?.message || "Login failed. Please try again.";
        return false;
      } finally {
        this.loading = false;
      }
    },

    logout() {
      this.token = "";
      this.user = null;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    },
  },

  getters: {
    isLoggedIn: (state) => !!state.token,
    userRole: (state) => state.user?.role || "",
  },
});
