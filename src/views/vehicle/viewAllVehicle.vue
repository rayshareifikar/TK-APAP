<script setup lang="ts">
import { ref, computed, onMounted, h, resolveComponent } from "vue";
import type { ColumnDef } from "@tanstack/vue-table";
import {
  useVueTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  FlexRender,
} from "@tanstack/vue-table";
import { useVehicleStore } from "@/stores/vehicles/vehicle.store";
import VButton from "@/components/common/VButton.vue";
import type { Vehicle } from "@/interfaces/vehicle.interface";

const vehicleStore = useVehicleStore();

const searchQuery = ref("");
const selectedType = ref("");

// pagination defaults & options
const defaultPageSize = 10;
const pageSizeOptions = ref<number[]>([5, 10, 20, 50, 0]); // 0 will represent "All"

onMounted(async () => {
  await vehicleStore.fetchVehicles();
});

const filteredVehicles = computed(() => {
  const lowerKeyword = searchQuery.value.toLowerCase();
  return vehicleStore.vehicles.filter((v) => {
    const matchesSearch = Object.values(v).some((val) =>
      typeof val === "string" && val.toLowerCase().includes(lowerKeyword)
    );
    const matchesType =
      selectedType.value === "" || v.type === selectedType.value;
    return matchesSearch && matchesType;
  });
});

const vehicleTypes = computed(() => {
  const types = vehicleStore.vehicles.map((v) => v.type);
  return [...new Set(types)];
});

const columns: ColumnDef<Vehicle>[] = [
  {
    id: "no",
    header: "No",
    cell: (info) => info.row.index + 1,
  },
  // ID numeric sorting
  {
    accessorKey: "id",
    header: "ID",
    enableSorting: true,
    sortingFn: "basic",
    cell: (info) => String(info.getValue() ?? ""),
  },
  {
    accessorKey: "type",
    header: "Type",
    enableSorting: false,
    cell: (info) => String(info.getValue() ?? ""),
  },
  {
    accessorKey: "brand",
    header: "Brand",
    enableSorting: false,
    cell: (info) => String(info.getValue() ?? ""),
  },
  {
    accessorKey: "model",
    header: "Model",
    enableSorting: false,
    cell: (info) => String(info.getValue() ?? ""),
  },
  // capacity numeric
  {
    accessorKey: "capacity",
    header: "Capacity",
    enableSorting: true,
    sortingFn: "basic",
    cell: (info) => Number(info.getValue() ?? 0),
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: false,
    cell: (info) => {
      const value = String(info.getValue() ?? "");
      return h(
        "span",
        {
          class:
            value === "Available"
              ? "text-green-600 font-medium"
              : "text-red-500 font-medium",
        },
        value
      );
    },
  },
  // price: accessorFn untuk sort by raw number, tampilkan format Rupiah
  {
    id: "price",
    header: "Price per Day",
    enableSorting: true,
    accessorFn: (row) => row.price ?? 0,
    sortingFn: "basic",
    cell: (info) => {
      const value = Number(info.getValue() ?? 0);
      return `Rp ${value.toLocaleString("id-ID", { minimumFractionDigits: 2 })}`;
    },
  },
  {
    id: "actions",
    header: "Action",
    cell: (info) => {
      const RouterLink = resolveComponent("RouterLink");
      const vehicle = info.row.original;
      return h(
        RouterLink,
        { to: `/vehicles/${vehicle.id}` },
        {
          default: () =>
            h(
              VButton,
              {
                class:
                  "bg-green-600 hover:bg-green-700 text-white rounded-md px-4 py-1 font-medium",
              },
              { default: () => "Detail" }
            ),
        }
      );
    },
  },
];

// TanStack Table setup
const table = useVueTable<Vehicle>({
  get data() {
    return filteredVehicles.value;
  },
  get columns() {
    return columns;
  },
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  initialState: { pagination: { pageSize: defaultPageSize }, sorting: [] },
});

// Helper: set page size; if 0 => all rows
function setPageSizeFromSelect(size: number) {
  if (size === 0) {
    // show all rows: set pageSize to total rows length
    table.setPageSize(Math.max(1, filteredVehicles.value.length || 1));
    table.setPageIndex(0);
  } else {
    table.setPageSize(size);
    table.setPageIndex(0);
  }
}

// Reset all filters, search, sorting, and pagination
function resetFilters() {
  searchQuery.value = "";
  selectedType.value = "";
  table.setSorting([]); // clear sorting
  table.setPageIndex(0);
  setPageSizeFromSelect(defaultPageSize);
}
</script>

<template>
  <main class="min-h-screen bg-[#fdfdfd] flex flex-col items-center p-10 pt-24 px-6">
    <nav
      class="fixed top-0 left-0 w-full z-50 bg-[#F9F5F2] shadow-[0_2px_6px_rgba(0,0,0,0.1)] border-b border-[#E5D6CE]"
    >
      <div class="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
        <h1 class="text-2xl font-bold text-[#82B2C0]">
          <RouterLink to="/">Vehicle Rental App</RouterLink>
        </h1>
        <div class="space-x-6">
          <RouterLink to="/vehicles" class="text-[#82B2C0] hover:text-[#82B2C0] font-medium"
            >Vehicles</RouterLink
          >
          <RouterLink to="/bookings" class="text-gray-600 hover:underline font-medium"
            >Bookings</RouterLink
          >
          <RouterLink to="/maintenance" class="text-gray-600 hover:underline font-medium"
            >Maintenance</RouterLink
          >
        </div>
      </div>
    </nav>

    <div class="w-full max-w-6xl bg-white shadow-lg rounded-lg border border-gray-200 p-6">
      <div class="flex flex-wrap justify-between gap-3 mb-4">
        <div class="flex gap-3">
          <RouterLink to="/vehicles/create">
            <VButton class="bg-[#82B2C0] hover:opacity-90 text-white font-medium px-4 py-2 rounded-md">
              Add New Vehicle
            </VButton>
          </RouterLink>
        </div>

        <div class="flex gap-3 flex-wrap items-center">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by name, brand, or model..."
            class="border border-gray-300 rounded-lg px-4 py-2 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[#82B2C0]"
          />

          <select
            v-model="selectedType"
            class="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#82B2C0]"
          >
            <option value="">All Types</option>
            <option v-for="type in vehicleTypes" :key="type" :value="type">{{ type }}</option>
          </select>

          <!-- Reset button -->
          <button
            @click="resetFilters"
            class="px-3 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50"
            title="Reset search, filters, sorting"
          >
            Reset Filters
          </button>
        </div>
      </div>

      <!-- Table -->
      <table class="w-full border rounded-md text-sm">
        <thead>
          <tr
            v-for="headerGroup in table.getHeaderGroups()"
            :key="headerGroup.id"
            class="border-b border-gray-200"
          >
            <th
              v-for="header in headerGroup.headers"
              :key="header.id"
              class="px-6 py-4 text-left text-sm font-medium text-gray-700 cursor-pointer select-none"
              @click="header.column.getCanSort() && header.column.getToggleSortingHandler()?.($event)"
              :title="header.column.getCanSort() ? 'Click to sort (Shift+click for multi-sort)' : ''"
            >
              <div class="flex items-center gap-2">

                <!-- Render header label -->
                <FlexRender
                  :render="header.column.columnDef.header"
                  :props="header.getContext()"
                />

                <!-- ALWAYS VISIBLE SORT ICON -->
                <span
                  v-if="header.column.getCanSort()"
                  class="flex flex-col leading-none text-[9px]"
                >
                  <!-- ASC arrow -->
                  <span
                    class="transition-all"
                    :class="header.column.getIsSorted() === 'asc'
                      ? 'text-black'
                      : 'text-gray-400 opacity-40'"
                  >
                    ▲
                  </span>

                  <!-- DESC arrow -->
                  <span
                    class="transition-all -mt-[2px]"
                    :class="header.column.getIsSorted() === 'desc'
                      ? 'text-black'
                      : 'text-gray-400 opacity-40'"
                  >
                    ▼
                  </span>
                </span>
              </div>
            </th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="row in table.getRowModel().rows" :key="row.id" class="border-b border-gray-200 hover:bg-gray-50 transition-colors">
            <td v-for="cell in row.getVisibleCells()" :key="cell.id" class="px-6 py-4 text-sm text-gray-600">
              <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
            </td>
          </tr>

          <tr v-if="table.getRowModel().rows.length === 0">
            <td :colspan="columns.length" class="px-6 py-8 text-center text-sm text-gray-500">
              No data available
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination + page size + hint for multi-sort -->
      <div class="flex flex-col md:flex-row items-center justify-between gap-4 px-6 py-4 bg-white border-t border-gray-200 mt-4">
        <div class="text-sm text-gray-600">
          Showing
          {{ table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1 }}
          to
          {{
            Math.min(
              (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
              table.getFilteredRowModel().rows.length
            )
          }}
          of {{ table.getFilteredRowModel().rows.length }} entries
        </div>

        <div class="flex items-center gap-3">
          <!-- Page size select -->
          <div class="flex items-center gap-2">
            <label class="text-sm text-gray-600">Show</label>
            <select
              :value="table.getState().pagination.pageSize === filteredVehicles.length ? 0 : table.getState().pagination.pageSize"
              @change="(e) => setPageSizeFromSelect(Number((e.target as HTMLSelectElement).value))"
              class="border border-gray-300 rounded-md px-2 py-1"
            >
              <option v-for="size in pageSizeOptions" :key="size" :value="size">
                {{ size === 0 ? 'All' : size }}
              </option>
            </select>
            <span class="text-sm text-gray-600">entries</span>
          </div>

          <!-- Pagination controls -->
          <div class="flex items-center gap-1">
            <button @click="table.setPageIndex(0)" :disabled="!table.getCanPreviousPage()" class="px-3 py-1.5 border border-gray-300 rounded-md disabled:opacity-50 hover:bg-gray-50">«</button>
            <button @click="table.previousPage()" :disabled="!table.getCanPreviousPage()" class="px-3 py-1.5 border border-gray-300 rounded-md disabled:opacity-50 hover:bg-gray-50">‹</button>
            <span class="px-4 py-1.5 text-sm text-gray-600">
              Page {{ table.getState().pagination.pageIndex + 1 }} of {{ table.getPageCount() }}
            </span>
            <button @click="table.nextPage()" :disabled="!table.getCanNextPage()" class="px-3 py-1.5 border border-gray-300 rounded-md disabled:opacity-50 hover:bg-gray-50">›</button>
            <button @click="table.setPageIndex(table.getPageCount() - 1)" :disabled="!table.getCanNextPage()" class="px-3 py-1.5 border border-gray-300 rounded-md disabled:opacity-50 hover:bg-gray-50">»</button>
          </div>

          <!-- multi-sort hint -->
          <div class="ml-4 text-xs text-gray-500">
            Tip: Shift+click column headers for multi-column sort
          </div>
        </div>
      </div>
    </div>
  </main>
</template>
