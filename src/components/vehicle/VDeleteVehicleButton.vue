<script setup lang="ts">
import { defineProps, defineEmits } from "vue"
import VButton from "@/components/common/VButton.vue"
import { useVehicleStore } from "@/stores/vehicles/vehicle.store"

const props = defineProps<{ vehicleId: string }>()
const emit = defineEmits(["deleted"])
const vehicleStore = useVehicleStore()

const handleDelete = async () => {
  if (!confirm("Yakin ingin menghapus kendaraan ini?")) return
  try {
    await vehicleStore.deleteVehicle(props.vehicleId)
    emit("deleted")
  } catch (e) {
    console.error("Gagal menghapus kendaraan:", e)
  }
}
</script>

<template>
  <VButton
    class="bg-red-500 hover:bg-red-600 text-white w-full"
    @click="handleDelete"
  >
    Hapus
  </VButton>
</template>
