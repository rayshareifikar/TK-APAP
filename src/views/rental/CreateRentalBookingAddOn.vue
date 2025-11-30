<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { toast } from "vue-sonner";
import api from "@/plugins/api";

const router = useRouter();
const addOns = ref<any[]>([]);
const selectedAddOns = ref<string[]>([]);

const pendingBooking = JSON.parse(localStorage.getItem("pendingBooking") || "{}");

const fetchAddOns = async () => {
    try {
        const res = await api.get(import.meta.env.VITE_API_URL + "/addons");
        addOns.value = res.data || [];
    } catch (e) {
        console.error(e);
        toast.error("Gagal memuat add-ons");
    }
};

onMounted(fetchAddOns);
function goBack() {
    router.push('/bookings/create')
}

async function submitBooking() {
    const payload = {
        ...pendingBooking,
        addOnIds: selectedAddOns.value,
    };

    try {
        const res = await api.post(import.meta.env.VITE_API_URL + "/bookings/create", payload);
        const booking = res.data.data;
        console.log("Booking response:", res.data.data);
        // const booking2 = res.data.data;
        // console.log("Booking response:", res.data);


        // Ambil billId dari respons DTO

            toast.success("Booking berhasil dibuat! Melanjutkan ke pembayaran.");
            localStorage.removeItem("pendingBooking");
            console.log("Saving pendingBill:", {
              serviceName: "vehiclerental",
              serviceReferenceId: booking.id,
              amount: Math.round(booking.totalPrice),
              customerId: booking.customerId,
            });

            localStorage.setItem(
              "pendingBill",
              JSON.stringify({
                serviceName: "vehiclerental",
                serviceReferenceId: booking.id ?? "", // pastikan tidak undefined
                amount: booking.totalPrice ? Math.round(booking.totalPrice) : 0,
                customerId: booking.customerId ?? "",
              })
            );
        console.log(localStorage.getItem("pendingBill"));


            // Redirect ke halaman detail tagihan menggunakan ID yang dikembalikan
            router.push({
              path: `/bill/create`,
            });


    } catch (e: any) {
        console.error(e);
        toast.error(e.response?.data?.message || "Gagal membuat booking");
    }
}
</script>

<template>
    <div class="max-w-xl mx-auto mt-24 bg-white shadow-lg rounded-2xl p-8">
        <nav
            class="fixed top-0 left-0 w-full z-50 bg-[#F9F5F2] shadow-[0_2px_6px_rgba(0,0,0,0.1)] border-b border-[#E5D6CE]"
        >
            <div class="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
                <h1 class="text-2xl font-bold text-[#82B2C0]">
                    <RouterLink to="/">Vehicle Rental App</RouterLink>
                </h1>
                <div class="space-x-6">
                    <RouterLink to="/vehicles" class="text-gray-600 font-medium hover:underline"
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
        <h1 class="text-xl font-bold mb-4 text-gray-800">Step 2: Choose Add-Ons</h1>

        <div class="space-y-3">
            <div
                v-for="a in addOns"
                :key="a.id"
                class="flex justify-between items-center border rounded-lg p-3 cursor-pointer hover:bg-gray-50"
            >
                <label class="flex items-center space-x-2 w-full cursor-pointer">
                    <input type="checkbox" :value="a.id" v-model="selectedAddOns" class="h-4 w-4" />
                    <span class="text-gray-700">{{ a.name }}</span>
                </label>
                <span class="text-[#82B2C0] font-semibold">Rp {{ a.price.toLocaleString("id-ID") }}</span>
            </div>
        </div>

        <div class="flex justify-between mt-6">
            <button
                type="button"
                @click="goBack"
                class="px-5 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            >
                Previous
            </button>
            <button
                type="button"
                @click="submitBooking"
                class="px-5 py-2 bg-[#82B2C0] text-white rounded-lg hover:bg-green-700"
            >
                Save
            </button>
        </div>
    </div>
</template>
