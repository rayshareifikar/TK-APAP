<script setup lang="ts">
import { ref, reactive, onMounted, computed, h } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import DataTable from '@/components/common/VDataTable.vue'
import VButton from '@/components/common/VButton.vue'

axios.defaults.baseURL = 'http://localhost:8080'
const token = localStorage.getItem('token') || ''
if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

function parseJwt(tokenStr: string | null) {
  if (!tokenStr) return null
  try {
    const payload = tokenStr.split('.')[1]
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(decodeURIComponent(escape(decoded)))
  } catch {
    return null
  }
}

const router = useRouter()
const jwt = parseJwt(token)
const role = jwt?.role || ''
const currentCustomerId = jwt?.customerId || jwt?.sub || ''

interface Bill {
  id: string
  customerId: string
  serviceName: string
  serviceReferenceId?: string
  description?: string
  amount: number
  status: string | number
  dueDate?: string
  createdAt?: string
  paymentTimestamp?: string | null
}

const bills = ref<Bill[]>([])
const loading = ref(false)
const apiError = ref<string | null>(null)
const successMsg = ref<string | null>(null)

const filters = reactive({
  customerId: '',
  serviceName: '',
  status: '',
  sortBy: 'createdAt',
  sortDir: 'desc',
  pageSize: 100,
})

const allowedServices = ['Flight', 'Accommodation', 'Insurance', 'VehicleRental', 'TourPackage']

const detailModal = reactive({ visible: false, data: null as Bill | null, loading: false })
const payModal = reactive({
  visible: false,
  bill: null as Bill | null,
  couponCode: '',
  loading: false,
})

async function loadBills() {
  loading.value = true
  apiError.value = null
  try {
    const params: any = { pageSize: filters.pageSize }
    if (filters.customerId) params.customerId = filters.customerId
    if (filters.serviceName) params.serviceName = filters.serviceName
    if (filters.status) params.status = filters.status
    if (filters.sortBy) params.sortBy = filters.sortBy
    if (filters.sortDir) params.sortDir = filters.sortDir
    if (allowedServices.includes(role) && role !== 'superadmin') params.serviceName = role
    if (role === 'customer' && currentCustomerId) params.customerId = currentCustomerId

    const resp = await axios.get('/api/bill', { params })
    bills.value = resp.data.data || []
    if (!bills.value.length) apiError.value = 'No Bill Found'
  } catch (err: any) {
    console.error(err)
    apiError.value = err?.response?.data?.message || 'Failed to fetch bills'
    bills.value = []
  } finally {
    loading.value = false
  }
}

const filteredBills = computed(() =>
  bills.value.filter((b) => {
    const statusNorm = normalizeStatus(b.status)
    const filterNorm = filters.status.toLowerCase()
    const matchesCustomer = !filters.customerId || b.customerId?.includes(filters.customerId)
    const matchesService =
      !filters.serviceName ||
      b.serviceName?.toLowerCase().includes(filters.serviceName.toLowerCase())
    const matchesStatus = !filters.status || statusNorm === filterNorm
    return matchesCustomer && matchesService && matchesStatus
  }),
)

/* client-side sorting based on filters.sortBy / sortDir */
const sortedBills = computed(() => {
  const arr = [...filteredBills.value]
  const key = filters.sortBy
  const dir = filters.sortDir === 'asc' ? 1 : -1
  arr.sort((a: any, b: any) => {
    const va = a?.[key] ?? ''
    const vb = b?.[key] ?? ''
    if (typeof va === 'number' || typeof vb === 'number') {
      return (Number(va) - Number(vb)) * dir
    }
    return String(va).localeCompare(String(vb)) * dir
  })
  return arr
})

function statusBadgeClass(status: any) {
  const s = typeof status === 'number' ? (status === 1 ? 'Paid' : 'Unpaid') : String(status)
  if (s.toLowerCase() === 'paid') return 'bg-green-100 text-green-800'
  if (s.toLowerCase() === 'unpaid') return 'bg-yellow-100 text-yellow-800'
  return 'bg-gray-100 text-gray-800'
}
function normalizeStatus(raw: any) {
  if (raw === 1 || String(raw).toLowerCase() === 'paid') return 'paid'
  return 'unpaid'
}
// Tambahkan computed untuk daftar customerId unik
const customerOptions = computed(() => {
  const ids = bills.value.map((b) => b.customerId).filter(Boolean)
  return Array.from(new Set(ids)) // unik
})


function goToDetailPage(billId: string) {
  router.push({ path: `/bill/detail/${billId}` }).catch(() => {})
}

async function openDetail(billId: string) {
  detailModal.visible = true
  detailModal.loading = true
  detailModal.data = null
  apiError.value = null
  try {
    const resp = await axios.get(`/api/bill/${billId}`)
    detailModal.data = resp.data
  } catch (err: any) {
    apiError.value = 'Failed to load bill detail'
  } finally {
    detailModal.loading = false
  }
}

function openPayModal(bill: Bill) {
  payModal.bill = bill
  payModal.couponCode = ''
  payModal.visible = true
}

async function confirmPay() {
  if (!payModal.bill) return
  payModal.loading = true
  apiError.value = null
  try {
    const payload: any = {}
    if (payModal.couponCode) payload.couponCode = payModal.couponCode
    const resp = await axios.post(`/api/bill/${payModal.bill.id}/pay`, payload)
    const updated = resp.data || {}
    const idx = bills.value.findIndex((b) => b.id === updated.id)
    if (idx >= 0) bills.value[idx] = { ...bills.value[idx], ...updated }
    if (detailModal.data?.id === updated.id) detailModal.data = { ...detailModal.data, ...updated }
    payModal.visible = false
    successMsg.value = 'Pembayaran Berhasil!'
  } catch (err: any) {
    apiError.value = err?.response?.data?.message || 'Payment Failed'
  } finally {
    payModal.loading = false
    await loadBills()
  }
}

const columns = [
  { header: 'ID Tagihan', accessorKey: 'id' },
  { header: 'ID Customer', accessorKey: 'customerId' },
  { header: 'Deskripsi', accessorKey: 'description' },
  { header: 'Layanan', accessorKey: 'serviceName' },
  {
    header: 'Jumlah',
    accessorKey: 'amount',
    cell: (info: any) => `Rp ${Number(info.getValue()).toLocaleString('id-ID')}`,
  },
  {
    header: 'Status',
    accessorKey: 'status',
    cell: (info: any) => {
      const val = info.getValue()
      const text = val === 1 || String(val).toLowerCase() === 'paid' ? 'Paid' : 'Unpaid'
      return h('span', { class: statusBadgeClass(val) }, text)
    },
  },
  {
    header: 'Aksi',
    accessorKey: 'actions',
    cell: (info: any) => {
      const row = (info.row && (info.row.original ?? info.row)) || info?.row || {}
      const isPaid = row?.status === 1 || String(row?.status).toLowerCase() === 'paid'
      const children: any[] = []
      children.push(
        h(
          VButton,
          {
            class: 'bg-blue-500 text-white',
            onClick: () => goToDetailPage(row.id),
            style: { marginRight: '8px' },
          },
          () => 'Lihat Detail',
        ),
      )

      return h('div', { class: 'flex gap-2' }, children)
    },
  },
]

onMounted(loadBills)
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="flex justify-between items-center">
      <h1 class="text-xl font-bold">Semua Tagihan</h1>
      <VButton class="bg-[#82B2C0] text-white" @click="loadBills">Refresh</VButton>
    </div>

    <!-- Filters -->
    <div class="grid grid-cols-1 md:grid-cols-6 gap-3">
      <select v-model="filters.customerId" class="border p-2 rounded md:col-span-2">
        <option value="">Semua Customer</option>
        <option v-for="id in customerOptions" :key="id" :value="id">
          {{ id }}
        </option>
      </select>

      <input
        v-model="filters.serviceName"
        placeholder="Cari serviceName"
        class="border p-2 rounded"
      />
      <select v-model="filters.status" class="border p-2 rounded">
        <option value="">Semua Status</option>
        <option value="Paid">Paid</option>
        <option value="Unpaid">Unpaid</option>
      </select>
    </div>

    <div v-if="loading" class="text-gray-500">Loading...</div>
    <div v-if="apiError" class="text-red-600">{{ apiError }}</div>
    <div v-if="successMsg" class="text-green-600">{{ successMsg }}</div>

    <!-- single DataTable with sorting handled client-side via sortedBills -->
    <div v-if="sortedBills.length" class="overflow-x-auto mt-4">
      <DataTable :data="sortedBills" :columns="columns" :pageSize="10" />
    </div>
    <div v-else class="py-6 text-center text-gray-600">Tidak ada tagihan</div>

    <!-- Detail Modal -->
    <div
      v-if="detailModal.visible"
      class="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
    >
      <div class="bg-white p-6 rounded max-w-2xl w-full">
        <div class="flex justify-between items-center mb-4">
          <h3 class="font-semibold">Detail Tagihan {{ detailModal.data?.id || '' }}</h3>
          <div class="flex gap-2">
            <VButton class="bg-gray-300" @click="detailModal.visible = false">Tutup</VButton>


          </div>
        </div>
        <div v-if="detailModal.loading" class="py-4">Loading...</div>
        <div v-else-if="detailModal.data">
          <table class="w-full text-left">
            <tr>
              <td class="font-medium py-1">ID Tagihan</td>
              <td>{{ detailModal.data.id }}</td>
            </tr>
            <tr>
              <td class="font-medium py-1">ID Customer</td>
              <td>{{ detailModal.data.customerId }}</td>
            </tr>
            <tr>
              <td class="font-medium py-1">Deskripsi</td>
              <td>{{ detailModal.data.description }}</td>
            </tr>
            <tr>
              <td class="font-medium py-1">Jumlah</td>
              <td>Rp {{ Number(detailModal.data.amount).toLocaleString('id-ID') }}</td>
            </tr>
            <tr>
              <td class="font-medium py-1">Status</td>
              <td>{{ detailModal.data.status }}</td>
            </tr>
            <tr>
              <td class="font-medium py-1">ID Referensi Layanan</td>
              <td>{{ detailModal.data.serviceReferenceId }}</td>
            </tr>
            <tr>
              <td class="font-medium py-1">Tanggal Dibuat</td>
              <td>{{ detailModal.data.createdAt }}</td>
            </tr>
            <tr
              v-if="
                String(detailModal.data.status).toLowerCase() === 'paid' ||
                detailModal.data.status === 1
              "
            >
              <td class="font-medium py-1">Dibayar pada</td>
              <td>{{ detailModal.data.paymentTimestamp }}</td>
            </tr>
          </table>
        </div>
      </div>
    </div>

    <!-- Pay Modal -->
    <div
      v-if="payModal.visible"
      class="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
    >
      <div class="bg-white p-6 rounded max-w-md w-full">
        <h3 class="font-semibold mb-3">Konfirmasi Pembayaran</h3>
        <div class="mb-2">
          ID Tagihan: <strong>{{ payModal.bill?.id }}</strong>
        </div>
        <div class="mb-2">
          Jumlah:
          <strong>Rp {{ Number(payModal.bill?.amount || 0).toLocaleString('id-ID') }}</strong>
        </div>
        <div class="mb-3">
          <label class="block text-sm font-medium mb-1">Coupon Code (opsional)</label>
          <input
            v-model="payModal.couponCode"
            class="border px-3 py-2 rounded w-full"
            placeholder="Masukkan coupon code"
          />
        </div>
        <div class="flex justify-end gap-3">
          <VButton class="bg-gray-300" @click="payModal.visible = false">Batal</VButton>
          <VButton class="bg-[#82B2C0] text-white" :disabled="payModal.loading" @click="confirmPay">
            {{ payModal.loading ? 'Memproses...' : 'Bayar Sekarang' }}
          </VButton>
        </div>
        <div v-if="apiError" class="text-red-600 mt-3">{{ apiError }}</div>
      </div>
    </div>
  </div>
</template>
