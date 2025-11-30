<script setup lang="ts">
import { reactive, computed, onMounted, h } from "vue";
import { useBillStore } from "@/stores/Bill/bill.store";
import DataTable from "@/components/common/VDataTable.vue";
import VButton from "@/components/common/VButton.vue";
import { useRouter } from "vue-router";

// --- parse JWT dari localStorage ---
function parseJwt(token: string | null) {
  if (!token) return null;
  try {
    const base64 = token.split(".")[1];
    const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, "=");
    return JSON.parse(atob(padded));
  } catch (err) {
    console.error("JWT parse error:", err);
    return null;
  }
}

// --- Pinia store ---
const store = useBillStore();
const router = useRouter();

// --- Filters lokal untuk UI ---
const filters = reactive({
  status: "",
  sortBy: "createdAt",
  sortDir: "desc",
});

// --- Ambil JWT & customerId ---
const token = localStorage.getItem("token");
const jwt = parseJwt(token);
const currentCustomerId = jwt?.customerId || jwt?.sub || "";

// --- Normalisasi status ---
function normalizeStatus(raw: any) {
  if (raw === 1 || String(raw).toLowerCase() === "paid") return "paid";
  return "unpaid";
}

// --- Computed filtered bills ---
const filteredBills = computed(() =>
  store.bills
    .filter((b) => {
      const statusNorm = normalizeStatus(b.status);
      const filterNorm = filters.status.toLowerCase();
      return !filters.status || statusNorm === filterNorm;
    })
    .sort((a, b) => {
      const dir = filters.sortDir === "asc" ? 1 : -1;
      const va = a[filters.sortBy] ?? "";
      const vb = b[filters.sortBy] ?? "";
      if (typeof va === "number" || typeof vb === "number") return (Number(va) - Number(vb)) * dir;
      return String(va).localeCompare(String(vb)) * dir;
    })
);

// --- Columns DataTable ---
const columns = [
  { header: "ID Tagihan", accessorKey: "id" },
  { header: "Deskripsi", accessorKey: "description" },
  { header: "Layanan", accessorKey: "serviceName" },
  {
    header: "Jumlah",
    accessorKey: "amount",
    cell: (info: any) => `Rp ${Number(info.getValue() ?? 0).toLocaleString("id-ID")}`,
  },
  {
    header: "Status",
    accessorKey: "status",
    cell: (info: any) => {
      const val = info.getValue();
      const isPaid = val === 1 || String(val).toLowerCase() === "paid";
      const className = isPaid ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700";
      const text = isPaid ? "Paid" : "Unpaid";
      return h("span", { class: className + " px-2 py-1 rounded text-sm" }, text);
    },
  },
  { header: "Tanggal Dibuat", accessorKey: "createdDate" },
  {
    header: "Aksi",
    accessorKey: "actions",
    cell: (info: any) => {
      const row = info.row?.original ?? {};
      const children: any[] = [];
      children.push(
        h(
          VButton,
          {
            class: "bg-blue-500 text-white",
            onClick: () => router.push(`/bill/detail/${row.id}`).catch(() => {}),
            style: { marginRight: "8px" },
          },
          () => "Lihat Detail"
        )
      );
      return h("div", { class: "flex gap-2" }, children);
    },
  },
];

// --- OnMounted: fetch bills untuk customer ---
onMounted(() => {
  if (currentCustomerId) {
    store.fetchByCustomer(currentCustomerId, { sortBy: "createdAt", sortDir: "desc" });
  }
});
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="flex justify-between items-center">
      <h1 class="text-xl font-bold">Tagihan Saya</h1>
      <VButton class="bg-[#82B2C0] text-white" @click="store.fetchByCustomer(currentCustomerId)">
        Refresh
      </VButton>
    </div>

    <!-- Filter Status -->
    <div class="grid grid-cols-1 md:grid-cols-6 gap-3">
      <select v-model="filters.status" class="border p-2 rounded">
        <option value="">Semua Status</option>
        <option value="Paid">Paid</option>
        <option value="Unpaid">Unpaid</option>
      </select>
      <select v-model="filters.sortBy" class="border p-2 rounded md:col-span-2">
        <option value="createdDate">Tanggal Dibuat</option>
        <option value="serviceName">Nama Layanan</option>
      </select>

      <select v-model="filters.sortDir" class="border p-2 rounded">
        <option value="asc">Ascending</option>
        <option value="desc">Descending</option>
      </select>

    </div>

    <!-- Loading / Error -->
    <div v-if="store.loading" class="text-gray-500">Loading...</div>
    <div v-if="store.error" class="text-red-600">{{ store.error }}</div>

    <!-- DataTable -->
    <div v-if="filteredBills.length" class="mt-4">
      <DataTable :data="filteredBills" :columns="columns" :pageSize="10" />
    </div>

    <div v-else-if="!store.loading" class="text-gray-600 text-center py-6">
      Tidak ada tagihan
    </div>
  </div>
</template>
