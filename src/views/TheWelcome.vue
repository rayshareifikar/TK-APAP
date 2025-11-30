<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import { RouterLink } from 'vue-router';

// State untuk menampung data statistik yang didapat dari BE
const totalVehicles = ref<number | null>(null)
const totalVendors = ref<number | null>(null)
const totalBookings = ref<number | null>(null)
const errorMessage = ref<string | null>(null)

// State untuk menampung peran pengguna (SIMULASI/DUMMY)
// Dalam aplikasi nyata, peran ini harus didapatkan dari response login atau token
const userRole = ref<'SUPERADMIN' | 'RENTAL_VENDOR' | 'CUSTOMER'>('SUPERADMIN')

// Fungsi untuk menentukan peran yang akan ditampilkan di UI
const roleDisplay = computed(() => {
    switch (userRole.value) {
        case 'SUPERADMIN':
            return 'Super Admin (Global)';
        case 'RENTAL_VENDOR':
            return 'Vendor Penyewaan';
        case 'CUSTOMER':
            return 'Pelanggan';
        default:
            return 'Unknown';
    }
});

// Computed properties untuk label dinamis berdasarkan userRole
const vehicleLabel = computed(() => {
    if (userRole.value === 'RENTAL_VENDOR') {
        // Label untuk Vendor
        return 'Kendaraan Milik Anda';
    }
    // Label untuk Admin/Customer
    return 'Total Kendaraan Terdaftar';
});

const vendorLabel = computed(() => {
    if (userRole.value === 'RENTAL_VENDOR') {
        // Label untuk Vendor
        return 'Jumlah Cabang (Anda)';
    }
    // Label untuk Admin/Customer
    return 'Total Vendor Terdaftar';
});

const bookingLabel = computed(() => {
    if (userRole.value === 'CUSTOMER') {
        // Label untuk Customer
        return 'Total Booking Anda';
    } else if (userRole.value === 'RENTAL_VENDOR') {
        // Label untuk Vendor
        return 'Total Booking Masuk';
    }
    // Label untuk Admin
    return 'Total Booking Dibuat';
});

// Fungsi yang memuat data dari backend
onMounted(async () => {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
             errorMessage.value = 'Token otentikasi tidak ditemukan. Harap login.';
             return;
        }

        const response = await axios.get('http://localhost:8080/api', {
            headers: {
                // Menggunakan token dari Local Storage untuk autentikasi
                Authorization: `Bearer ${token}`
            }
        });

        // Data yang diterima dari BE sudah terfilter (berdasarkan kode BE yang sudah disajikan sebelumnya)
        totalVehicles.value = response.data.totalVehicles
        totalVendors.value = response.data.totalVendors
        totalBookings.value = response.data.totalBookings
    } catch (error) {
        console.error("API Error:", error)
        errorMessage.value = 'Gagal memuat data statistik. (Cek koneksi BE dan token).'
    }
})

// Fungsi untuk mengganti peran (hanya untuk simulasi/testing UI)
function switchRole(role: 'SUPERADMIN' | 'RENTAL_VENDOR' | 'CUSTOMER') {
    userRole.value = role;
    // NOTE: Dalam aplikasi nyata, Anda akan memuat ulang data di sini,
    // tetapi untuk demonstasi FE, kita hanya mengubah label.
}
</script>


<template>
  <main class="min-h-screen bg-[#F9F5F2] flex flex-col items-center p-10 pt-24 px-6">
    <nav
      class="fixed top-0 left-0 w-full z-50 bg-[#F9F5F2] shadow-[0_2px_6px_rgba(0,0,0,0.1)] border-b border-[#E5D6CE]"
    >
      <div class="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
        <h1 class="text-2xl font-bold text-[#82B2C0]">
          <RouterLink to="/">Vehicle Rental App</RouterLink>
        </h1>
        <div class="space-x-6">
          <RouterLink to="/vehicles" class="text-gray-600 hover:underline font-semibold"
            >Kendaraan</RouterLink
          >
          <RouterLink to="/bookings" class="text-gray-600 hover:underline font-medium"
            >Booking</RouterLink
          >
          <RouterLink to="/maintenance" class="text-gray-600 hover:underline font-medium"
            >Perawatan</RouterLink
          >
        </div>
      </div>
    </nav>

    <div
      class="w-full max-w-4xl bg-white shadow-lg rounded-2xl border border-gray-200 p-8 text-center"
    >
      <h2 class="text-3xl font-bold text-gray-800 mb-3">
        Selamat Datang!
      </h2>

      <!-- Role Selector for Demo -->
      <div class="mb-6 p-4 bg-indigo-50 rounded-xl border border-indigo-200">
        <p class="text-lg font-semibold text-indigo-800 mb-2">Simulasi Peran:</p>
        <p class="text-sm text-indigo-600 mb-3">Peran Saat Ini: <span class="font-bold">{{ roleDisplay }}</span></p>
        <div class="flex flex-wrap justify-center gap-3">
            <button
                @click="switchRole('SUPERADMIN')"
                :class="['px-4 py-2 text-sm rounded-lg font-medium transition-colors', userRole === 'SUPERADMIN' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-indigo-600 border border-indigo-600 hover:bg-indigo-50']"
            >
                SUPERADMIN
            </button>
            <button
                @click="switchRole('RENTAL_VENDOR')"
                :class="['px-4 py-2 text-sm rounded-lg font-medium transition-colors', userRole === 'RENTAL_VENDOR' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-indigo-600 border border-indigo-600 hover:bg-indigo-50']"
            >
                VENDOR
            </button>
            <button
                @click="switchRole('CUSTOMER')"
                :class="['px-4 py-2 text-sm rounded-lg font-medium transition-colors', userRole === 'CUSTOMER' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-indigo-600 border border-indigo-600 hover:bg-indigo-50']"
            >
                CUSTOMER
            </button>
        </div>
        <p class="text-xs text-red-500 mt-2">Tombol ini hanya mengubah label di FE. Data angka di BE harus di-load ulang agar terfilter sesuai peran.</p>
      </div>

      <h3 class="text-xl font-semibold text-gray-800 mb-5">Statistik Platform</h3>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
        <!-- Card 1: Vehicles -->
        <div class="bg-gray-50 rounded-xl p-6 shadow-sm">
          <img
            src="https://img.icons8.com/color/48/car--v1.png"
            alt="vehicle"
            class="mx-auto mb-2"
          />
          <p class="text-gray-600 font-medium h-10 flex items-center justify-center text-center">{{ vehicleLabel }}</p>
          <p class="text-2xl font-bold mt-1 text-[#82B2C0]">
            {{ totalVehicles !== null ? totalVehicles : 'Loading...' }}
          </p>
        </div>

        <!-- Card 2: Vendors -->
        <div class="bg-gray-50 rounded-xl p-6 shadow-sm">
          <img
            src="https://img.icons8.com/color/48/administrator-male--v1.png"
            alt="vendor"
            class="mx-auto mb-2"
          />
          <p class="text-gray-600 font-medium h-10 flex items-center justify-center text-center">{{ vendorLabel }}</p>
          <p class="text-2xl font-bold mt-1 text-[#82B2C0]">
            <!-- Jika Vendor, vendor count di BE adalah 1, jadi kita tampilkan saja 1 -->
            {{ totalVendors !== null ? totalVendors : 'Loading...' }}
          </p>
        </div>

        <!-- Card 3: Bookings -->
        <div class="bg-gray-50 rounded-xl p-6 shadow-sm">
          <img
            src="https://img.icons8.com/color/48/booking.png"
            alt="booking"
            class="mx-auto mb-2"
          />
          <p class="text-gray-600 font-medium h-10 flex items-center justify-center text-center">{{ bookingLabel }}</p>
          <p class="text-2xl font-bold mt-1 text-[#82B2C0]">
            {{ totalBookings !== null ? totalBookings : 'Loading...' }}
          </p>
        </div>
      </div>

      <div class="flex justify-center gap-4">
        <RouterLink to="/vehicles">
          <button
            class="bg-[#82B2C0] hover:opacity-90 text-white font-medium px-6 py-2 rounded-lg shadow"
          >
            Lihat Kendaraan
          </button>
        </RouterLink>

        <RouterLink to="/bookings">
          <button
            class="bg-[#82B2C0] hover:opacity-90 text-white font-medium px-6 py-2 rounded-lg shadow"
          >
            Buat Booking
          </button>
        </RouterLink>
      </div>

      <p v-if="errorMessage" class="text-red-500 font-medium mt-4">
        {{ errorMessage }}
      </p>
    </div>
  </main>
</template>
