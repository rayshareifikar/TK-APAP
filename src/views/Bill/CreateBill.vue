<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue-sonner";
// import api from "@/plugins/api"; // Hapus jika tidak digunakan

// DTO
import type { CreateBillRequest, BillResponse } from "@/interfaces/bill.interface";

// Pinia Store
import { useBillStore } from "@/stores/Bill/bill.store";
const billStore = useBillStore();

const router = useRouter();

const loading = ref(false);
const error = ref<string | null>(null);

// =====================
// FORM DATA (DTO)
// =====================
const form = ref<CreateBillRequest>({
  customerId: "",
  serviceName: "",
  serviceReferenceId: "",
  description: "",
  amount: 0,
});

// =====================
// LOAD DATA FROM LOCALSTORAGE (DIREFACTOR)
// =====================
onMounted(async () => {
  loading.value = true;
  error.value = null; // Clear error sebelum loading

  const pending = localStorage.getItem("pendingBill");

  if (!pending) {
    error.value = "Tidak ada data tagihan yang ditemukan. Silakan buat booking baru.";
    loading.value = false;
    return;
  }

  try {
    // 💡 Gunakan 'any' untuk hasil parsing, lalu validasi properti
    const data: any = JSON.parse(pending);
    const customerId = data.customerId || "";
    const serviceRefId = data.serviceReferenceId || "";
    const rawAmount = data.amount;

    // 🛑 VALIDASI KRITIS
    const requiredFields = ['serviceName', 'serviceReferenceId', 'amount', 'customerId'];
    const missing = requiredFields.filter(field => !data[field] && data[field] !== 0);

    if (missing.length > 0) {
        throw new Error(`Data tidak lengkap di LocalStorage: ${missing.join(', ')} hilang.`);
    }

    // ✅ PASTIKAN AMOUNT ADALAH NUMBER
    const parsedAmount = Number(data.amount);

    if (isNaN(parsedAmount) || parsedAmount < 0) {
        throw new Error("Amount tagihan tidak valid (bukan angka atau negatif).");
    }


    // ✅ PENGISIAN FORM (DTO)
    form.value.serviceName = data.serviceName;
    form.value.serviceReferenceId = data.serviceReferenceId;
    form.value.amount = Number(rawAmount) || 0; // Gunakan nilai yang sudah dipastikan number
    form.value.customerId = customerId;

    // optional: description
    form.value.description = data.description || `Pembayaran untuk ${data.serviceName}`;

    // ✅ Hapus item setelah berhasil dimuat
    localStorage.removeItem("pendingBill");

    try {
          const createdBill = await billStore.createBill(form.value);
          toast.success(`Bill berhasil dibuat! ID: ${createdBill.id}`);
          router.push(`/bill/detail/${createdBill.id}`);
        } catch (err: any) {
          console.error(err);
          error.value = billStore.error || "Gagal membuat Bill.";
          toast.error(error.value);
        }

  } catch (e: any) {
    console.error("Error loading or parsing data:", e);
    // Tampilkan error ke user
    error.value = `Gagal memuat data tagihan. Error: ${e.message || "Data LocalStorage korup."}`;
    // Hapus LocalStorage yang korup agar tidak mengganggu lagi
    localStorage.removeItem("pendingBill");
  } finally {
    loading.value = false;
  }
});

// ... (sisanya: submitBill tidak berubah) ...
async function submitBill() {
  if (!form.value.customerId) {
    error.value = "Customer ID wajib diisi.";
    alert(error.value);
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    const createdBill: BillResponse = await billStore.createBill(form.value);

    alert("Bill berhasil dibuat! ID: " + createdBill.id);
    router.push(`/bill/${createdBill.id}`);
  } catch (err) {
    console.error(err);
    error.value = billStore.error || "Gagal membuat Bill.";
    toast.error(error.value);
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="w-full flex justify-center mt-6 py-15">
    <nav class="fixed top-0 left-0 w-full z-50 bg-[#F9F5F2] shadow">
      <div class="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
        <h1 class="text-2xl font-bold text-[#82B2C0]">
          <RouterLink to="/">Vehicle Rental App</RouterLink>
        </h1>
        <div class="space-x-6">
          <RouterLink to="/vehicles">Vehicles</RouterLink>
          <RouterLink to="/bookings">Bookings</RouterLink>
          <RouterLink to="/maintenance">Maintenance</RouterLink>
        </div>
      </div>
    </nav>

    <div v-if="loading" class="text-center py-20">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-[#82B2C0] mx-auto mb-2"></div>
      Memuat data...
    </div>

    <div v-else class="w-[600px] bg-white p-8 rounded-lg shadow-md mt-20">
      <h2 class="font-bold text-2xl mb-6 text-gray-800 border-b pb-2">Create Bill</h2>

      <div v-if="error" class="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md">
        {{ error }}
      </div>

      <div class="mb-6 p-4 border rounded bg-gray-50">
        <p><b>Service:</b> <span class="uppercase font-medium">{{ form.serviceName }}</span></p>
        <p><b>Reference ID:</b> <span class="break-all">{{ form.serviceReferenceId }}</span></p>
      </div>

      <div class="space-y-4">
        <div>
          <label class="font-semibold text-gray-700">Customer ID</label>
          <input v-model="form.customerId" disabled class="w-full border px-3 py-2 rounded bg-gray-100" />
        </div>

        <div>
          <label class="font-semibold text-gray-700">Description</label>
          <input v-model="form.description" disabled class="w-full border px-3 py-2 rounded" />
        </div>

        <div>
          <label class="font-semibold text-gray-700">Amount</label>
          <input
            :value="form.amount?.toLocaleString('id-ID') ?? '0'"
            disabled
            class="w-full border px-3 py-2 rounded bg-gray-100"
          />
        </div>
      </div>

      <div class="mt-6 flex gap-3">
        <!-- <button
          @click="submitBill"
          :disabled="loading || !form.customerId || form.amount <= 0"
          class="bg-indigo-600 text-white px-5 py-2 rounded hover:bg-indigo-700 disabled:bg-indigo-300"
        >
          Create Bill
        </button> -->

        <RouterLink to="/bookings" class="bg-gray-500 text-white px-5 py-2 rounded hover:bg-gray-600">
          Back
        </RouterLink>
      </div>
    </div>
  </div>
</template>
