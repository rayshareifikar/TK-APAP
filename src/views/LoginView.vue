<template>
  <div class="min-h-screen flex justify-center items-center bg-gray-100">
    <div class="w-96 bg-white p-6 rounded-lg shadow">
      <h2 class="text-xl font-semibold text-center mb-4">Login</h2>

      <div
        v-if="authStore.error"
        class="bg-red-100 text-red-700 mb-3 p-2 rounded"
      >
        {{ authStore.error }}
      </div>

      <form @submit.prevent="handleLogin">
        <div class="mb-3">
          <label class="font-semibold">Username</label>
          <input
            v-model="username"
            type="text"
            class="w-full border p-2 rounded"
            required
          />
        </div>

        <div class="mb-3">
          <label class="font-semibold">Password</label>
          <input
            v-model="password"
            type="password"
            class="w-full border p-2 rounded"
            required
          />
        </div>

        <button
          type="submit"
          class="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
          :disabled="authStore.loading"
        >
          <span v-if="authStore.loading">Loading...</span>
          <span v-else>Login</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useAuthStore } from "@/stores/auth.store";
import router from "@/router";

const username = ref("");
const password = ref("");

const authStore = useAuthStore();

const handleLogin = async () => {
  const success = await authStore.login({
    username: username.value,
    password: password.value,
  });

  if (success) {
    alert("Login berhasil!");
    router.push("/dashboard")
  }
};
</script>
