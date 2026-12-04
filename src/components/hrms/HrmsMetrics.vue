<template>
  <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
    <!-- Total Employees -->
    <div
      @click="router.push('/employees')"
      class="group flex items-center p-3.5 bg-white dark:bg-gray-900 rounded-md border border-gray-150 dark:border-gray-800 shadow-sm hover:border-blue-500 dark:hover:border-blue-500/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 cursor-pointer transition-all duration-200"
    >
      <div
        class="flex items-center justify-center w-10 h-10 bg-blue-50 dark:bg-blue-950/40 rounded-lg text-blue-600 dark:text-blue-400 shrink-0 group-hover:scale-105 transition-transform duration-200"
      >
        <svg
          class="fill-current"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            fill-rule="evenodd"
            clip-rule="evenodd"
            d="M8.80443 5.60156C7.59109 5.60156 6.60749 6.58517 6.60749 7.79851C6.60749 9.01185 7.59109 9.99545 8.80443 9.99545C10.0178 9.99545 11.0014 9.01185 11.0014 7.79851C11.0014 6.58517 10.0178 5.60156 8.80443 5.60156ZM5.10749 7.79851C5.10749 5.75674 6.76267 4.10156 8.80443 4.10156C10.8462 4.10156 12.5014 5.75674 12.5014 7.79851C12.5014 9.84027 10.8462 11.4955 8.80443 11.4955C6.76267 11.4955 5.10749 9.84027 5.10749 7.79851ZM4.86252 15.3208C4.08769 16.0881 3.70377 17.0608 3.51705 17.8611C3.48384 18.0034 3.5211 18.1175 3.60712 18.2112C3.70161 18.3141 3.86659 18.3987 4.07591 18.3987H13.4249C13.6343 18.3987 13.7992 18.3141 13.8937 18.2112C13.9797 18.1175 14.017 18.0034 13.9838 17.8611C13.7971 17.0608 13.4132 16.0881 12.6383 15.3208C11.8821 14.572 10.6899 13.955 8.75042 13.955C6.81096 13.955 5.61877 14.572 4.86252 15.3208ZM3.8071 14.2549C4.87163 13.2009 6.45602 12.455 8.75042 12.455C11.0448 12.455 12.6292 13.2009 13.6937 14.2549C14.7397 15.2906 15.2207 16.5607 15.4446 17.5202C15.7658 18.8971 14.6071 19.8987 13.4249 19.8987H4.07591C2.89369 19.8987 1.73504 18.8971 2.05628 17.5202C2.28015 16.5607 2.76117 15.2906 3.8071 14.2549ZM15.3042 11.4955C14.4702 11.4955 13.7006 11.2193 13.0821 10.7533C13.3742 10.3314 13.6054 9.86419 13.7632 9.36432C14.1597 9.75463 14.7039 9.99545 15.3042 9.99545C16.5176 9.99545 17.5012 9.01185 17.5012 7.79851C17.5012 6.58517 16.5176 5.60156 15.3042 5.60156C14.7039 5.60156 14.1597 5.84239 13.7632 6.23271C13.6054 5.73284 13.3741 5.26561 13.082 4.84371C13.7006 4.37777 14.4702 4.10156 15.3042 4.10156C17.346 4.10156 19.0012 5.75674 19.0012 7.79851C19.0012 9.84027 17.346 11.4955 15.3042 11.4955ZM19.9248 19.8987H16.3901C16.7014 19.4736 16.9159 18.969 16.9827 18.3987H19.9248C20.1341 18.3987 20.2991 18.3141 20.3936 18.2112C20.4796 18.1175 20.5169 18.0034 20.4837 17.861C20.2969 17.0607 19.913 16.088 19.1382 15.3208C18.4047 14.5945 17.261 13.9921 15.4231 13.9566C15.2232 13.6945 14.9995 13.437 14.7491 13.1891C14.5144 12.9566 14.262 12.7384 13.9916 12.5362C14.3853 12.4831 14.8044 12.4549 15.2503 12.4549C17.5447 12.4549 19.1291 13.2008 20.1936 14.2549C21.2395 15.2906 21.7206 16.5607 21.9444 17.5202C22.2657 18.8971 21.107 19.8987 19.9248 19.8987Z"
          />
        </svg>
      </div>
      <div class="ml-3 min-w-0">
        <p
          class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider truncate"
        >
          Employees
        </p>
        <h4 class="text-base font-bold text-gray-800 dark:text-gray-200 mt-0.5 leading-none">
          {{ dashboardStore.loading ? '...' : dashboardStore.totalEmployeeCount.toLocaleString() }}
        </h4>
      </div>
    </div>

    <!-- Designations -->
    <div
      @click="router.push('/designations')"
      class="group flex items-center p-3.5 bg-white dark:bg-gray-900 rounded-md border border-gray-150 dark:border-gray-800 shadow-sm hover:border-green-500 dark:hover:border-green-500/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 cursor-pointer transition-all duration-200"
    >
      <div
        class="flex items-center justify-center w-10 h-10 bg-green-50 dark:bg-green-950/40 rounded-lg text-green-600 dark:text-green-400 shrink-0 group-hover:scale-105 transition-transform duration-200"
      >
        <svg
          class="fill-current"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12ZM12 14C9.33 14 4 15.34 4 18V20H20V18C20 15.34 14.67 14 12 14Z"
          />
          <path
            d="M18 2C17.45 2 17 2.45 17 3V4H7V3C7 2.45 6.55 2 6 2C5.45 2 5 2.45 5 3V21C5 21.55 5.45 22 6 22C6.55 22 7 21.55 7 21V20H17V21C17 21.55 17.45 22 18 22C18.55 22 19 21.55 19 21V3C19 2.45 18.55 2 18 2Z"
            stroke="currentColor"
            stroke-width="0.5"
          />
        </svg>
      </div>
      <div class="ml-3 min-w-0">
        <p
          class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider truncate"
        >
          Designations
        </p>
        <h4 class="text-base font-bold text-gray-800 dark:text-gray-200 mt-0.5 leading-none">
          {{ dashboardStore.loading ? '...' : dashboardStore.designationCount.toLocaleString() }}
        </h4>
      </div>
    </div>

    <!-- Employment Types -->
    <div
      @click="router.push('/employment-types')"
      class="group flex items-center p-3.5 bg-white dark:bg-gray-900 rounded-md border border-gray-150 dark:border-gray-800 shadow-sm hover:border-purple-500 dark:hover:border-purple-500/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 cursor-pointer transition-all duration-200"
    >
      <div
        class="flex items-center justify-center w-10 h-10 bg-purple-50 dark:bg-purple-950/40 rounded-lg text-purple-600 dark:text-purple-400 shrink-0 group-hover:scale-105 transition-transform duration-200"
      >
        <svg
          class="fill-current"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M14 6V4H5V21H7V14H12V12H7V6H14M15 6H18V9H20V6C20 4.89 19.1 4 18 4H15V6M20 10V13H18V10H20M20 14V18C20 19.1 19.1 20 18 20H15V18H18V14H20Z"
          />
        </svg>
      </div>
      <div class="ml-3 min-w-0">
        <p
          class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider truncate"
        >
          Employ. Types
        </p>
        <h4 class="text-base font-bold text-gray-800 dark:text-gray-200 mt-0.5 leading-none">
          {{ dashboardStore.loading ? '...' : dashboardStore.employmentTypeCount.toLocaleString() }}
        </h4>
      </div>
    </div>

    <!-- Contract Types -->
    <div
      @click="router.push('/contract-types')"
      class="group flex items-center p-3.5 bg-white dark:bg-gray-900 rounded-md border border-gray-150 dark:border-gray-800 shadow-sm hover:border-orange-500 dark:hover:border-orange-500/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 cursor-pointer transition-all duration-200"
    >
      <div
        class="flex items-center justify-center w-10 h-10 bg-orange-50 dark:bg-orange-950/40 rounded-lg text-orange-600 dark:text-orange-400 shrink-0 group-hover:scale-105 transition-transform duration-200"
      >
        <svg
          class="fill-current"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"
          />
          <path d="M8,12V14H16V12H8M8,16V18H13V16H8Z" />
        </svg>
      </div>
      <div class="ml-3 min-w-0">
        <p
          class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider truncate"
        >
          Contracts
        </p>
        <h4 class="text-base font-bold text-gray-800 dark:text-gray-200 mt-0.5 leading-none">
          {{ dashboardStore.loading ? '...' : dashboardStore.contractTypeCount.toLocaleString() }}
        </h4>
      </div>
    </div>

    <!-- Shifts -->
    <div
      @click="router.push('/shifts')"
      class="group flex items-center p-3.5 bg-white dark:bg-gray-900 rounded-md border border-gray-150 dark:border-gray-800 shadow-sm hover:border-indigo-500 dark:hover:border-indigo-500/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 cursor-pointer transition-all duration-200"
    >
      <div
        class="flex items-center justify-center w-10 h-10 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg text-indigo-600 dark:text-indigo-400 shrink-0 group-hover:scale-105 transition-transform duration-200"
      >
        <svg
          class="fill-current"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z"
          />
        </svg>
      </div>
      <div class="ml-3 min-w-0">
        <p
          class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider truncate"
        >
          Shifts
        </p>
        <h4 class="text-base font-bold text-gray-800 dark:text-gray-200 mt-0.5 leading-none">
          {{ dashboardStore.loading ? '...' : dashboardStore.shiftCount.toLocaleString() }}
        </h4>
      </div>
    </div>

    <!-- Leave Policies -->
    <div
      @click="router.push('/leave-policies')"
      class="group flex items-center p-3.5 bg-white dark:bg-gray-900 rounded-md border border-gray-150 dark:border-gray-800 shadow-sm hover:border-teal-500 dark:hover:border-teal-500/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 cursor-pointer transition-all duration-200"
    >
      <div
        class="flex items-center justify-center w-10 h-10 bg-teal-50 dark:bg-teal-950/40 rounded-lg text-teal-600 dark:text-teal-400 shrink-0 group-hover:scale-105 transition-transform duration-200"
      >
        <svg
          class="fill-current"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M9,10V12H7V10H9M13,10V12H11V10H13M17,10V12H15V10H17M19,3A2,2 0 0,1 21,5V19A2,2 0 0,1 19,21H5C3.89,21 3,20.1 3,19V5A2,2 0 0,1 5,3H6V1H8V3H16V1H18V3H19M19,19V8H5V19H19M9,14V16H7V14H9M13,14V16H11V14H13M17,14V16H15V14H17Z"
          />
        </svg>
      </div>
      <div class="ml-3 min-w-0">
        <p
          class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider truncate"
        >
          Leave Policies
        </p>
        <h4 class="text-base font-bold text-gray-800 dark:text-gray-200 mt-0.5 leading-none">
          {{ dashboardStore.loading ? '...' : dashboardStore.leavePolicyCount.toLocaleString() }}
        </h4>
      </div>
    </div>

    <!-- Departments -->
    <div
      @click="router.push('/departments')"
      class="group flex items-center p-3.5 bg-white dark:bg-gray-900 rounded-md border border-gray-150 dark:border-gray-800 shadow-sm hover:border-pink-500 dark:hover:border-pink-500/50 hover:bg-gray-50/50 dark:hover:bg-gray-800/30 cursor-pointer transition-all duration-200"
    >
      <div
        class="flex items-center justify-center w-10 h-10 bg-pink-50 dark:bg-pink-950/40 rounded-lg text-pink-600 dark:text-pink-400 shrink-0 group-hover:scale-105 transition-transform duration-200"
      >
        <svg
          class="fill-current"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M12 2L13.09 8.26L18 9L13.09 9.74L12 16L10.91 9.74L6 9L10.91 8.26L12 2Z" />
          <path
            d="M19 15L20.09 18.26L23 19L20.09 19.74L19 23L17.91 19.74L15 19L17.91 18.26L19 15Z"
          />
          <path d="M5 15L6.09 18.26L9 19L6.09 19.74L5 23L3.91 19.74L1 19L3.91 18.26L5 15Z" />
        </svg>
      </div>
      <div class="ml-3 min-w-0">
        <p
          class="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider truncate"
        >
          Departments
        </p>
        <h4 class="text-base font-bold text-gray-800 dark:text-gray-200 mt-0.5 leading-none">
          {{ dashboardStore.loading ? '...' : dashboardStore.departmentCount.toLocaleString() }}
        </h4>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDashboardStore } from '../../stores/dashboardStore'
import { useRouter } from 'vue-router'

const dashboardStore = useDashboardStore()
const router = useRouter()

// Computed properties
const getActivePercentage = () => {
  if (dashboardStore.totalEmployeeCount === 0) return '0'
  const percentage = (dashboardStore.activeEmployeeCount / dashboardStore.totalEmployeeCount) * 100
  return percentage.toFixed(1)
}
</script>
