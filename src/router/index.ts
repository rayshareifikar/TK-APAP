import { createRouter, createWebHistory } from 'vue-router'
import createVehicle from '../views/vehicle/createVehicle.vue'
import viewAllVehicle from '../views/vehicle/viewAllVehicle.vue'
import ViewAllRentalBooking from '../views/rental/viewAllRentalBooking.vue'
import DetailVehicle from '@/views/vehicle/detailVehicle.vue'
import updateVehicle from '@/views/vehicle/updateVehicle.vue'
import DetailRentalBooking from '@/views/rental/DetailRentalBooking.vue'
import CreateRentalBooking from '@/views/rental/CreateRentalBooking.vue'
import CreateRentalBookingAddOn from '@/views/rental/CreateRentalBookingAddOn.vue'
import UpdateDetails from '@/views/rental/UpdateDetails.vue'
import UpdateAddOns from '@/views/rental/UpdateAddOn.vue'
import UpdateStatus from '@/views/rental/UpdateStatus.vue'
import BookingStatistics from '@/views/BookingStatistics.vue'
import viewAllMaintenance from '@/views/maintenance/viewAllMaintenance.vue'
import CreateMaintenance from '@/views/maintenance/createMaintenance.vue'
import detailMaintenance from '@/views/maintenance/detailMaintenance.vue'
import UpdateMaintenance from '@/views/maintenance/updateMaintenance.vue'
import BillManagement from '@/views/Bill/BillManagement.vue'
import BillDetail from '@/views/Bill/BillDetail.vue'
import LoginView from '@/views/LoginView.vue'
import TheWelcome from '@/views/TheWelcome.vue'
import CreateBill from '@/views/Bill/CreateBill.vue'
import BillCustomer from '@/views/Bill/BillCustomer.vue'
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: LoginView,
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: TheWelcome,
    },

    {
      path: '/vehicles',
      name: 'Vehicles',
      component: viewAllVehicle,
    },
    {
      path: '/vehicles/create',
      name: 'createVehicles',
      component: createVehicle,
    },
    {
      path: '/vehicles/:id',
      name: 'detailVehicle',
      component: DetailVehicle,
    },
    {
      path: '/vehicles/:id/update',
      name: 'updateVehicles',
      component: updateVehicle,
    },
    {
      path: '/bookings',
      name: 'viewAllRentalBooking',
      component: ViewAllRentalBooking,
    },
    {
      path: '/bookings/:id',
      name: 'detailRentalBooking',
      component: DetailRentalBooking,
    },
    {
      path: '/bookings/create',
      name: 'createRentalBookingAddOns',
      component: CreateRentalBooking,
    },
    {
      path: '/select-addons',
      component: CreateRentalBookingAddOn,
    },
    {
      path: '/bookings/:id/update-details',
      component: UpdateDetails,
    },
    {
      path: '/bookings/:id/update-addons',
      component: UpdateAddOns,
    },
    {
      path: '/bookings/:id/update-status',
      component: UpdateStatus,
    },
    {
      path: '/bookings/chart',
      component: BookingStatistics,
    },
    {
      path: '/maintenance',
      name: 'viewAllMaintenance',
      component: viewAllMaintenance,
    },
    {
      path: '/maintenance/create',
      name: 'createMaintenance',
      component: CreateMaintenance,
    },
    {
      path: '/maintenance/:id',
      name: 'detailMaintenance',
      component: detailMaintenance,
    },
    {
      path: '/maintenance/update/:id',
      name: 'updateMaintenance',
      component: UpdateMaintenance,
    },
    {
      path: '/bill',
      name: 'viewAllBill',
      component: BillManagement
    },
    {
      path: '/bill/detail/:id',
      name: 'billdetail',
      component: BillDetail,
    },
    {
      path: '/bill/create',
      name: 'CreateBill',
      component: CreateBill,
    },
    {
      path: "/bill/customer",
      name: "BillCustomer",
      component: BillCustomer,
    },
    

  ],
})

export default router
