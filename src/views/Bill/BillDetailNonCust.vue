<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import type { BillResponse, OptionalCouponRequest } from '@/interfaces/bill.interface'
import VButton from '@/components/common/VButton.vue'

axios.defaults.baseURL = 'http://localhost:8080'
const token = localStorage.getItem('token') || ''
if (token) axios.defaults.headers.common['Authorization'] = `Bearer ${token}`

const route = useRoute()
const router = useRouter()
const billId = route.params.id as string

const bill = ref<BillResponse | null>(null)
const loading = ref(false)
const apiError = ref<string | null>(null)

interface PayModalState {
  visible: boolean
  couponCode: string
  loading: boolean
}
const payModal = ref<PayModalState>({
  visible: false,
  couponCode: '',
  loading: false,
})

async function loadBill() {
  loading.value = true
  apiError.value = null
  try {
    const resp = await axios.get<BillResponse>(`/api/bill/detail/${billId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`
      }
    });
    bill.value = resp.data.data
  } catch (err: any) {
    apiError.value = err?.response?.data?.message || 'Failed to load bill detail'
  } finally {
    loading.value = false
  }
}

async function confirmPay() {
  if (!bill.value) return
  payModal.value.loading = true
  apiError.value = null
  try {
    const payload: OptionalCouponRequest = {}
    if (payModal.value.couponCode) payload.couponCode = payModal.value.couponCode
    const resp = await axios.post<BillResponse>(`/api/bill/${bill.value.id}/pay`,
      payload,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`
        }
      }
    );
    bill.value = resp.data
    payModal.value.visible = false
    alert('Pembayaran berhasil!')
  } catch (err: any) {
    apiError.value = err?.response?.data?.message || 'Payment failed'
  } finally {
    payModal.value.loading = false
  }
}

function goBack() {
  router.back()
}

onMounted(loadBill)
</script>

<template>
  <div class="p-6 max-w-2xl mx-auto space-y-4">
    <h1 class="text-2xl font-bold mb-4">Detail Tagihan</h1>

    <div v-if="loading" class="text-gray-500">Loading...</div>
    <div v-else-if="apiError" class="text-red-600">{{ apiError }}</div>

    <div v-else-if="bill" class="space-y-3">
      <table class="w-full text-left border-collapse">
        <tr>
          <td class="font-medium py-1">ID Tagihan</td>
          <td>{{ bill.id }}</td>
        </tr>
        <tr>
          <td class="font-medium py-1">Deskripsi</td>
          <td>{{ bill.description }}</td>
        </tr>
        <tr>
          <td class="font-medium py-1">Jumlah</td>
          <td>Rp {{ Number(bill.amount).toLocaleString('id-ID') }}</td>
        </tr>
        <tr>
          <td class="font-medium py-1">Status</td>
          <td>
            {{
              typeof bill.status === 'number'
                ? bill.status === 1
                  ? 'Paid'
                  : 'Unpaid'
                : bill.status
            }}
          </td>
        </tr>
        <tr>
          <td class="font-medium py-1">ID Referensi Layanan</td>
          <td>{{ bill.serviceReferenceId }}</td>
        </tr>
        <tr>
          <td class="font-medium py-1">Tanggal Dibuat</td>
          <td>{{ bill.createdDate }}</td>
        </tr>
        <tr v-if="String(bill.status).toLowerCase() === 'paid' || bill.status === 1">
          <td class="font-medium py-1">Dibayar pada</td>
          <td>{{ bill.paymentTimestamp }}</td>
        </tr>
      </table>

   

      <!-- Tombol Kembali -->
      <div class="mt-4">
        <VButton class="bg-gray-300" @click="goBack">Kembali</VButton>
      </div>
    </div>



        <div v-if="apiError" class="text-red-600">{{ apiError }}</div>
      </div>
</template>

<style scoped>
table td {
  padding: 0.5rem;
  border-bottom: 1px solid #e5e7eb;
}
</style>
