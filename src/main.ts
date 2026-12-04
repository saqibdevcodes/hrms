import './assets/main.css'
// Import Swiper styles
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import 'jsvectormap/dist/jsvectormap.css'
import 'flatpickr/dist/flatpickr.css'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import ConfirmationService from 'primevue/confirmationservice'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import VueApexCharts from 'vue3-apexcharts'
import 'sweetalert2/src/sweetalert2.scss'
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community'
import ToastService from 'primevue/toastservice'

// Register all Community features
ModuleRegistry.registerModules([AllCommunityModule])

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(VueApexCharts)

// Register PrimeVue components globally
app.use(PrimeVue)
app.use(ConfirmationService)
app.use(ToastService)

app.mount('#app')
