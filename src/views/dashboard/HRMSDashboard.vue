<template>
  <component
    :is="
      authStore.isSuperAdmin
        ? SuperAdminLayout
        : authStore.isAdmin || authStore.isHR
          ? AdminLayout
          : UserLayout
    "
  >
    <div class="space-y-2">
      <div
        class="bg-white dark:bg-gray-800 rounded-md shadow-sm border border-gray-200 dark:border-gray-700 px-4 py-2"
      >
        <div class="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div>
            <h1 class="text-xl font-bold text-gray-900 dark:text-white">
              {{ getPageTitle() }}
            </h1>
            <p class="text-gray-600 text-sm dark:text-gray-300">
              {{ getPageSubtitle() }}
            </p>
          </div>

          <!-- HR / Admin View Switcher: Company Operations vs Personal Attendance -->
          <div
            v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin"
            class="flex items-center gap-1 bg-slate-100 dark:bg-gray-700/60 p-1 rounded-md self-start sm:self-auto border border-slate-200/60 dark:border-gray-600"
          >
            <button
              @click="activeView = 'company'"
              :class="
                activeView === 'company'
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm font-bold'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium'
              "
              class="px-3 py-1.5 text-xs rounded transition-all flex items-center gap-1.5"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
              <span>Company Operations</span>
            </button>
            <button
              @click="activeView = 'personal'"
              :class="
                activeView === 'personal'
                  ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 shadow-sm font-bold'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-medium'
              "
              class="px-3 py-1.5 text-xs rounded transition-all flex items-center gap-1.5"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
              <span>My Attendance & Leaves</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Admin/HR Company Operations Dashboard -->
      <div
        v-if="(authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin) && activeView === 'company'"
        class="space-y-2"
      >
        <!-- Metrics Cards - Full Width in One Line -->
        <div class="w-full">
          <HrmsMetrics />
        </div>

        <AttendanceAnalysisCards />

        <!-- Iris Communications Attendance Policy & SOP Banner -->
        <div
          class="rounded-md border border-slate-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3"
        >
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold shrink-0">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/></svg>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h3 class="text-sm font-bold text-gray-900 dark:text-white">Iris Communications Attendance Policy &amp; Rules</h3>
                <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">Active SOP</span>
              </div>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                15-Min Grace Period &bull; 3 Late &amp; 1 Early / Month &bull; 0.5 Day Leave Deduction &bull; General Depts (9:30 AM – 6:00 PM) &bull; Research Wing (8:30 AM – 6:00 PM)
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0 self-start md:self-center">
            <button
              @click="showPolicyModal = true"
              class="px-3 py-1.5 text-xs font-bold rounded-md bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm transition flex items-center gap-1.5 cursor-pointer"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
              <span>View Policy &amp; Rules</span>
            </button>

            <a
              href="/guides/index.html"
              target="_blank"
              class="px-3 py-1.5 text-xs font-bold rounded-md bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition flex items-center gap-1.5"
              title="Interactive Flowcharts & Step-by-Step Presentation"
            >
              <span>🎓 HR Guides &amp; Flowcharts</span>
            </a>

            <a
              href="/attendance-policy-flowcharts.html"
              target="_blank"
              class="px-3 py-1.5 text-xs font-bold rounded-md bg-slate-100 hover:bg-slate-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 transition flex items-center gap-1.5"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/></svg>
              <span>Attendance SOP</span>
            </a>

            <router-link
              v-if="authStore.isSuperAdmin"
              to="/attendance-policy-settings"
              class="px-2.5 py-1.5 text-xs font-semibold rounded-md border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition"
              title="Edit Policy Settings Engine (Super Admin Only)"
            >
              ⚙️ Settings
            </router-link>
          </div>
        </div>

        <!-- Main Dashboard Content -->
        <div class="grid grid-cols-12 gap-2 md:gap-2">
          <!-- Department-wise Employee Strength -->
          <div class="col-span-12">
            <DepartmentStrengthChart />
          </div>

          <!-- Recent Employees -->
          <div class="col-span-12 xl:col-span-6">
            <RecentEmployees />
          </div>

          <!-- Leave Requests -->
          <div class="col-span-12 xl:col-span-6">
            <LeaveRequests />
          </div>
        </div>
      </div>

      <!-- Personal Dashboard (For Employees, Line Managers, AND HR in personal view mode) -->
      <div v-else>
        <PersonalDashboard />
      </div>
    </div>

    <!-- Attendance Policy Modal -->
    <AttendancePolicyModal v-if="showPolicyModal" @close="showPolicyModal = false" />
  </component>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import { useDashboardStore } from '../../stores/dashboardStore'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'

// HRMS Components
import HrmsMetrics from '../../components/hrms/HrmsMetrics.vue'
import AttendanceAnalysisCards from '../../components/hrms/AttendanceAnalysisCards.vue'
import DepartmentStrengthChart from '../../components/hrms/DepartmentStrengthChart.vue'
import RecentEmployees from '../../components/hrms/RecentEmployees.vue'
import LeaveRequests from '../../components/hrms/LeaveRequests.vue'
import PersonalDashboard from '../../components/hrms/PersonalDashboard.vue'
import AttendancePolicyModal from '../../components/hrms/AttendancePolicyModal.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'

const authStore = useAuthStore()
const dashboardStore = useDashboardStore()

const activeView = ref<'company' | 'personal'>('company')
const showPolicyModal = ref(false)

const getPageTitle = () => {
  if (activeView.value === 'personal') {
    return 'My Attendance & Dashboard'
  }
  if (authStore.isAdmin || authStore.isSuperAdmin) {
    return 'Admin Dashboard'
  } else if (authStore.isHR) {
    return 'HR Operations Dashboard'
  } else if (authStore.isManager) {
    return 'Line Manager Dashboard'
  } else {
    return 'My Dashboard'
  }
}

const getPageSubtitle = () => {
  if (activeView.value === 'personal') {
    return `Personal attendance logs, shift timings, leave deductions & balances for ${authStore.getUserDisplayName || 'you'}`
  }
  if (authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin) {
    return 'Welcome to Iris Communications Human Resource Management System'
  } else if (authStore.isManager) {
    return 'Team attendance supervision, pending approvals, and personal attendance & deduction tracker'
  } else {
    return `Welcome back, ${authStore.getUserDisplayName}! Here's your personal overview.`
  }
}

// Fetch dashboard data when component mounts
onMounted(() => {
  // Only fetch for admin/HR users since they see the full dashboard
  if (authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin) {
    dashboardStore.fetchDashboardData()
  }
})
</script>
