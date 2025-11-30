<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import axios from 'axios'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar } from 'vue-chartjs'
import VButton from '@/components/common/VButton.vue'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const period = ref('monthly')
const year = ref(new Date().getFullYear())
const chartData = ref<any>(null)
const chartOptions = ref<any>(null)
const loading = ref(false)
const error = ref<string | null>(null)

const years = Array.from({ length: 6 }, (_, i) => 2020 + i)

const fetchData = async () => {
  try {
    loading.value = true
    error.value = null

    const response = await axios.get(
      `http://localhost:8080/api/bookings/chart?period=${period.value}&year=${year.value}`,
      // `http://2306208426-be.hafizmuh.site/api/bookings/chart?period=${period.value}&year=${year.value}`,
    )

    const data = response.data
    const labels = data.map((d: any) => d.label)
    const values = data.map((d: any) => d.totalBookings)

    chartData.value = {
      labels,
      datasets: [
        {
          label: 'Reservations',
          data: values,
          backgroundColor: '#82B2C0',
          borderRadius: 6,
        },
      ],
    }

    chartOptions.value = {
      responsive: true,
      plugins: {
        legend: { display: true, position: 'top' },
        title: {
          display: true,
          text: `Booking Statistics (${period.value === 'monthly' ? 'Monthly' : 'Quarterly'}) - ${year.value}`,
          font: { size: 16, weight: 'bold' },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: 'Number of Bookings' },
        },
      },
    }
  } catch (err) {
    error.value = 'Failed to fetch chart data'
  } finally {
    loading.value = false
  }
}

onMounted(fetchData)
watch([period, year], fetchData)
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
          <RouterLink to="/vehicles" class="text-gray-600 hover:underline font-medium"
            >Vehicles</RouterLink
          >
          <RouterLink to="/bookings" class="text-[#82B2C0] hover:text-[#82B2C0] font-medium"
            >Bookings</RouterLink
          >
          <RouterLink to="/maintenance" class="text-gray-600 hover:underline font-medium"
            >Maintenance</RouterLink
          >
        </div>
      </div>
    </nav>

    <!-- Content container -->
    <div class="w-full max-w-6xl bg-white shadow-lg rounded-lg border border-gray-200 p-8">
      <div class="flex justify-between mb-6 flex-wrap gap-3">
        <h1 class="text-2xl font-bold text-gray-800">Booking Statistics</h1>

        <RouterLink to="/bookings">
          <VButton
            class="bg-[#82B2C0] hover:opacity-90 text-white font-medium px-4 py-2 rounded-md"
          >
            Back to Rental Booking
          </VButton>
        </RouterLink>
      </div>

      <!-- Filter -->
      <div class="flex flex-col md:flex-row gap-4 mb-6 justify-between">
        <div class="flex gap-3">
          <label class="font-semibold text-gray-700">View by:</label>
          <select
            v-model="period"
            class="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#82B2C0]"
          >
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
          </select>
        </div>

        <div class="flex gap-3">
          <label class="font-semibold text-gray-700">Year:</label>
          <select
            v-model="year"
            class="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#82B2C0]"
          >
            <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
          </select>
        </div>
      </div>

      <!-- Chart -->
      <div v-if="loading" class="text-gray-500 text-center py-10">Loading chart...</div>
      <div v-else-if="error" class="text-red-500 text-center py-10">
        {{ error }}
      </div>
      <div v-else-if="chartData" class="bg-[#F9F5F2] rounded-xl p-6 shadow-inner">
        <Bar :data="chartData" :options="chartOptions" />
      </div>

      <!-- Table -->
      <div v-if="chartData" class="mt-8 overflow-x-auto">
        <table class="min-w-full text-center border border-gray-200 rounded-xl">
          <thead class="bg-gray-100">
            <tr>
              <th class="py-2 border-b border-gray-200">
                {{ period === 'monthly' ? 'Month' : 'Quarter' }}
              </th>
              <th class="py-2 border-b border-gray-200">Number of Bookings</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(label, index) in chartData.labels" :key="label" class="hover:bg-gray-50">
              <td class="py-2 border-b border-gray-100 font-medium text-gray-700">
                {{ label }}
              </td>
              <td class="py-2 border-b border-gray-100 text-gray-600">
                {{ chartData.datasets[0].data[index] }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </main>
</template>
