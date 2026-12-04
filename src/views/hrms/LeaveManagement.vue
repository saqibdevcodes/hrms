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
    <div class="mx-auto animate-fade-in">
      <!-- Modernized Compact Header Section -->
      <div
        class="rounded-md border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 mb-2"
      >
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <!-- Title Block -->
          <div>
            <h1 class="text-base font-bold text-slate-800 dark:text-slate-200">Leave Management</h1>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              {{
                authStore.isAdmin || authStore.isHR
                  ? 'Manage all employee leave requests'
                  : 'View and manage your leave requests'
              }}
            </p>
          </div>

          <!-- Action Button Bar -->
          <div class="flex flex-wrap items-center gap-2">
            <!-- Reset Leave Balances (Admin, HR, SuperAdmin) -->
            <button
              v-if="authStore.isAdmin || authStore.isHR || authStore.isSuperAdmin"
              @click="showResetLeavesModal = true"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white rounded-md transition-colors shadow-sm cursor-pointer"
              title="Reset employee leaves overall, per department, or per employee"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Reset Leave Balances</span>
            </button>

            <button
              v-if="authStore.isEmployee"
              @click="leaveStore.showCreateModal = true"
              class="inline-flex items-center px-2.5 py-1.5 bg-brand-600 hover:bg-brand-700 text-xs font-bold text-white rounded-md transition-colors shadow-sm"
            >
              <span>Request Leave</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Balanced Stats Summary Row -->
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-2">
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-6 py-1 rounded-md shadow-sm flex justify-between items-center"
        >
          <h5 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Pending Requests
          </h5>
          <p class="text-xl font-black text-blue-600 dark:text-blue-400 mt-1">
            {{ leaveStore.statsLoading ? '...' : leaveStore.stats.pending }}
          </p>
        </div>
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-6 py-1 rounded-md shadow-sm flex justify-between items-center"
        >
          <h5 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Approved
          </h5>
          <p class="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {{ leaveStore.statsLoading ? '...' : leaveStore.stats.approved }}
          </p>
        </div>
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-6 py-1 rounded-md shadow-sm flex justify-between items-center"
        >
          <h5 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Rejected
          </h5>
          <p class="text-xl font-black text-rose-600 dark:text-rose-400 mt-1">
            {{ leaveStore.statsLoading ? '...' : leaveStore.stats.rejected }}
          </p>
        </div>
        <div
          class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-6 py-1 rounded-md shadow-sm flex justify-between items-center"
        >
          <h5 class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            On Leave Today
          </h5>
          <p class="text-xl font-black text-purple-600 dark:text-purple-400 mt-1">
            {{ leaveStore.statsLoading ? '...' : leaveStore.stats.onLeave }}
          </p>
        </div>
      </div>

      <!-- Grid Data Wrapper Card -->
      <div
        class="bg-white dark:bg-slate-900 rounded-md shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden"
      >
        <!-- Compact AgGridVue Configuration -->
        <AgGridVue
          :rowData="leaveStore.leaveRequests"
          :columnDefs="authStore.isAdmin || authStore.isHR ? colomnDefsAdmin : columnDefsEmployee"
          class="ag-theme-alpine w-full text-xs"
          :style="{ height: '440px' }"
          :rowHeight="38"
          :headerHeight="38"
          @grid-ready="onGridReady"
          :loading="leaveStore.isLoading"
          :theme="isDarkMode ? myTheme : themeQuartz"
        />

        <!-- Custom Compact Pagination Bar -->
        <div
          class="flex flex-wrap items-center justify-between gap-4 px-6 py-3 bg-slate-50/50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800"
        >
          <div class="flex items-center space-x-2.5">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400"
              >Rows per page</span
            >
            <select
              v-model.number="leaveStore.filters.limit"
              @change="onPageSizeChange"
              class="text-xs font-semibold border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
            >
              <option v-for="size in [10, 20, 50, 100]" :key="size" :value="size">
                {{ size }}
              </option>
            </select>
          </div>

          <div class="flex items-center space-x-1.5">
            <span class="text-xs text-slate-500 dark:text-slate-400 mr-2">
              Page
              <strong class="text-slate-800 dark:text-white font-semibold">{{
                leaveStore.filters.page
              }}</strong>
              of
              <strong class="text-slate-800 dark:text-white font-semibold">{{ totalPages }}</strong>
              &nbsp;·&nbsp;
              <span class="font-medium">{{ leaveStore.pagination.totalRecords }} records</span>
            </span>
            <button
              @click="goToPage(1)"
              :disabled="leaveStore.filters.page === 1 || leaveStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="First page"
            >
              «
            </button>
            <button
              @click="goToPage(leaveStore.filters.page - 1)"
              :disabled="leaveStore.filters.page === 1 || leaveStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Previous page"
            >
              ‹
            </button>

            <template v-for="p in visiblePages" :key="p">
              <span v-if="p === '...'" class="px-1 text-slate-400 dark:text-slate-600 text-xs"
                >…</span
              >
              <button
                v-else
                @click="goToPage(p as number)"
                :disabled="leaveStore.isLoading"
                :class="[
                  'min-w-[1.75rem] h-7 px-1.5 rounded-lg text-xs font-bold transition-all',
                  p === leaveStore.filters.page
                    ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/20'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300',
                ]"
              >
                {{ p }}
              </button>
            </template>

            <button
              @click="goToPage(leaveStore.filters.page + 1)"
              :disabled="leaveStore.filters.page >= totalPages || leaveStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Next page"
            >
              ›
            </button>
            <button
              @click="goToPage(totalPages)"
              :disabled="leaveStore.filters.page >= totalPages || leaveStore.isLoading"
              class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-600 dark:text-slate-400 transition-colors"
              title="Last page"
            >
              »
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit Leave Request Modal -->
    <transition name="fade">
      <div
        v-if="leaveStore.showCreateModal || leaveStore.showEditModal"
        class="fixed inset-0 backdrop-blur-sm bg-slate-900/40 dark:bg-slate-950/60 flex items-center justify-center z-50 p-4"
        @click.self="leaveStore.closeModal"
      >
        <div
          class="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl flex flex-col max-h-[90vh] overflow-hidden transform transition-all animate-slide-up"
        >
          <!-- Modal Header -->
          <div
            class="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0"
          >
            <h3 class="text-base font-bold text-slate-900 dark:text-white">
              {{ leaveStore.showEditModal ? 'Edit Leave Request' : 'Request Leave' }}
            </h3>
            <button
              @click="leaveStore.closeModal"
              class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            >
              <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- Modal Body Content -->
          <div class="p-6 overflow-y-auto space-y-4 flex-1">
            <form @submit.prevent="leaveStore.submitLeaveRequest" id="leaveForm" class="space-y-4">
              <FormInfoNote guide="leaveRequest" />
              <!-- Leave Type -->
              <div>
                <label
                  class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Leave Type <span class="text-rose-500">*</span>
                </label>
                <select
                  v-model="leaveStore.leaveForm.leaveType"
                  required
                  class="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-950 dark:text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                >
                  <option value="">Select leave type</option>
                  <option value="ANNUAL">Annual Leave</option>
                  <option value="SICK">Sick Leave</option>
                  <option value="CASUAL">Casual Leave</option>
                </select>
              </div>

              <!-- Start Date -->
              <div>
                <label
                  class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Start Date <span class="text-rose-500">*</span>
                </label>
                <input
                  v-model="leaveStore.leaveForm.startDate"
                  type="date"
                  required
                  :min="new Date().toISOString().split('T')[0]"
                  class="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-950 dark:text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>

              <!-- End Date -->
              <div>
                <label
                  class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  End Date <span class="text-rose-500">*</span>
                </label>
                <input
                  v-model="leaveStore.leaveForm.endDate"
                  type="date"
                  required
                  :min="leaveStore.leaveForm.startDate || new Date().toISOString().split('T')[0]"
                  class="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-950 dark:text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>

              <!-- Reason -->
              <div>
                <label
                  class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Reason <span class="text-rose-500">*</span>
                </label>
                <textarea
                  v-model="leaveStore.leaveForm.reason"
                  required
                  rows="3"
                  minlength="10"
                  maxlength="500"
                  placeholder="Please provide a reason for your leave request..."
                  class="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-950 dark:text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                ></textarea>
                <p class="text-[11px] text-slate-400 dark:text-slate-500 mt-1 font-medium">
                  {{ leaveStore.leaveForm.reason?.length || 0 }}/500 characters (min 10)
                </p>
              </div>

              <!-- Comments -->
              <div>
                <label
                  class="block text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Additional Comments
                </label>
                <textarea
                  v-model="leaveStore.leaveForm.comments"
                  rows="2"
                  maxlength="1000"
                  placeholder="Any additional comments (optional)..."
                  class="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-950 dark:text-white rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                ></textarea>
              </div>
            </form>
          </div>

          <!-- Sticky Footer Actions -->
          <div
            class="flex justify-end space-x-2.5 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 shrink-0"
          >
            <button
              type="button"
              @click="leaveStore.closeModal"
              class="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-md text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="leaveForm"
              :disabled="leaveStore.formLoading"
              class="flex items-center space-x-1.5 bg-brand-600 text-white px-4 py-2 rounded-md text-xs font-bold hover:bg-brand-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              <svg
                v-if="leaveStore.formLoading"
                class="animate-spin h-3.5 w-3.5"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  class="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  stroke-width="4"
                ></circle>
                <path
                  class="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              <span>{{
                leaveStore.formLoading
                  ? 'Submitting...'
                  : leaveStore.showEditModal
                    ? 'Update Request'
                    : 'Submit Request'
              }}</span>
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- View Leave Request Details Modal -->
    <transition name="fade">
      <div
        v-if="leaveStore.showViewModal && leaveStore.selectedRequest"
        class="fixed inset-0 backdrop-blur-sm bg-slate-900/40 dark:bg-slate-950/60 flex items-center justify-center z-50 p-4"
        @click.self="leaveStore.showViewModal = false"
      >
        <div
          class="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl flex flex-col max-h-[90vh] overflow-hidden transform transition-all animate-slide-up"
        >
          <!-- Modal Header -->
          <div
            class="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0"
          >
            <h3 class="text-base font-bold text-slate-900 dark:text-white">
              Leave Request Details
            </h3>
            <span
              class="text-xs px-2.5 py-1 rounded-md font-bold tracking-wide uppercase border"
              :class="leaveStore.getStatusClass(leaveStore.selectedRequest.status)"
            >
              {{ leaveStore.selectedRequest.status }}
            </span>
          </div>

          <!-- Dynamic Info Meta Panel -->
          <div class="p-6 overflow-y-auto space-y-4 flex-1 text-xs">
            <div
              class="bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 p-4 rounded-md space-y-3.5"
            >
              <div>
                <label
                  class="block font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500 mb-0.5"
                  >Employee</label
                >
                <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {{ leaveStore.selectedRequest.employee.firstName }}
                  {{ leaveStore.selectedRequest.employee.lastName }}
                  <span class="text-slate-400 font-medium ml-1"
                    >(${leaveStore.selectedRequest.employee.id || 'N/A'})</span
                  >
                </p>
              </div>

              <div>
                <label
                  class="block font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500 mb-0.5"
                  >Leave Type</label
                >
                <p class="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {{ leaveStore.formatLeaveType(leaveStore.selectedRequest.leaveType) }}
                </p>
              </div>

              <div>
                <label
                  class="block font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500 mb-0.5"
                  >Duration</label
                >
                <p class="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-relaxed">
                  {{ leaveStore.formatDateTime(leaveStore.selectedRequest.startDate) }} to
                  {{ leaveStore.formatDateTime(leaveStore.selectedRequest.endDate) }}
                  <span class="text-brand-600 dark:text-brand-400 font-bold ml-1">
                    ({{ leaveStore.selectedRequest.days }}
                    {{ leaveStore.selectedRequest.days === 1 ? 'day' : 'days' }})
                  </span>
                </p>
              </div>
            </div>

            <div class="space-y-1">
              <label
                class="block font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500"
                >Reason</label
              >
              <p
                class="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-50/50 dark:bg-slate-800/30 p-3 rounded-lg border border-slate-100 dark:border-slate-800/50"
              >
                {{ leaveStore.selectedRequest.reason }}
              </p>
            </div>

            <div v-if="leaveStore.selectedRequest?.comments" class="space-y-1">
              <label
                class="block font-bold uppercase tracking-wide text-slate-400 dark:text-slate-500"
                >Comments</label
              >
              <p
                class="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-50/50 dark:bg-slate-800/30 p-3 rounded-lg border border-slate-100 dark:border-slate-800/50"
              >
                {{ leaveStore.selectedRequest?.comments }}
              </p>
            </div>

            <!-- Dynamic Timestamps -->
            <div
              class="grid grid-cols-2 gap-3 pt-2 text-[11px] text-slate-400 dark:text-slate-500 font-medium"
            >
              <div>
                <span class="block uppercase font-bold tracking-wider text-[10px]"
                  >Submitted At</span
                >
                <span class="text-slate-600 dark:text-slate-300 font-semibold">{{
                  leaveStore.formatDateTime(leaveStore.selectedRequest.createdAt)
                }}</span>
              </div>
              <div v-if="leaveStore.selectedRequest.approvedAt">
                <span class="block uppercase font-bold tracking-wider text-[10px] text-emerald-600"
                  >Approved At</span
                >
                <span class="text-slate-600 dark:text-slate-300 font-semibold">{{
                  leaveStore.formatDateTime(leaveStore.selectedRequest.approvedAt)
                }}</span>
              </div>
              <div v-if="leaveStore.selectedRequest.rejectedAt">
                <span class="block uppercase font-bold tracking-wider text-[10px] text-rose-600"
                  >Rejected At</span
                >
                <span class="text-slate-600 dark:text-slate-300 font-semibold">{{
                  leaveStore.formatDateTime(leaveStore.selectedRequest.rejectedAt)
                }}</span>
              </div>
            </div>
          </div>

          <!-- Sticky Modal Close Action Footer -->
          <div
            class="flex justify-end px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 shrink-0"
          >
            <button
              @click="leaveStore.showViewModal = false"
              class="px-5 py-2 border border-slate-200 dark:border-slate-700 rounded-md text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </transition>

    <!-- Reset Leaves Modal -->
    <ResetLeavesModal
      v-if="showResetLeavesModal"
      @close="showResetLeavesModal = false"
      @success="handleResetSuccess"
    />
  </component>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { onMounted, computed, ref } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import { AgGridVue } from 'ag-grid-vue3'
import { useLeaveStore } from '../../stores/leaveStore'
import { colorSchemeDarkBlue, themeQuartz } from 'ag-grid-community'
import { useTheme } from '../../components/layout/ThemeProvider.vue'
import ResetLeavesModal from '@/components/hrms/ResetLeavesModal.vue'

const authStore = useAuthStore()
const leaveStore = useLeaveStore()
const myTheme = themeQuartz.withPart(colorSchemeDarkBlue)
const { isDarkMode } = useTheme()

const showResetLeavesModal = ref(false)

const handleResetSuccess = () => {
  leaveStore.fetchLeaveRequests()
  leaveStore.fetchStats()
}

const getStatusBadgeClasses = (status: string) => {
  switch (status) {
    case 'APPROVED':
      return 'text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/20 border-emerald-200/40'
    case 'REJECTED':
      return 'text-rose-700 bg-rose-50 dark:text-rose-400 dark:bg-rose-950/20 border-rose-200/40'
    case 'PENDING':
      return 'text-amber-700 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/10 border-amber-200/40'
    default:
      return 'text-slate-600 bg-slate-50 dark:text-slate-400 dark:bg-slate-800/50 border-slate-200/40'
  }
}

const columnDefs = [
  {
    headerName: 'Employee',
    field: 'employee',
    width: 210,
    filter: true,
    cellRenderer: (params: any) => {
      const val = params.value
      if (!val || !val.firstName)
        return '<div class="h-full flex items-center text-xs text-slate-400 italic">No Employee</div>'

      const initials = `${val.firstName.charAt(0)}${val.lastName.charAt(0)}`.toUpperCase()
      const fullName = `${val.firstName} ${val.lastName}`
      const department = val.departmentEntity?.name || 'Unassigned'
      return `
        <div class="flex items-center gap-3 h-full">
          <div class="flex items-center justify-center w-6 h-6 rounded-full text-brand-600 dark:text-brand-400 font-bold text-xs bg-slate-100 dark:bg-slate-800 shrink-0">
            ${initials}
          </div>
          <div class="flex flex-col leading-tight overflow-hidden">
            <span class="text-sm font-semibold text-slate-800 truncate dark:text-gray-200">${fullName}</span>
            <span class="text-[10px] text-slate-400 uppercase tracking-wider font-bold dark:text-slate-500">${department}</span>
          </div>
        </div>
      `
    },
  },
  {
    headerName: 'Leave Type',
    field: 'leaveType',
    width: 140,
    filter: true,
    cellRenderer: (params: any) => {
      return `
        <div class="h-full flex items-center text-xs font-semibold text-blue-600 dark:text-blue-400">
          ${leaveStore.formatLeaveType(params.value)}
        </div>
      `
    },
  },
  {
    headerName: 'Duration',
    field: 'days',
    width: 340,
    filter: true,
    cellRenderer: (params: any) => {
      const days = params.value
      const startDate = params.data.startDate
      const endDate = params.data.endDate
      const duration = `${leaveStore.formatDateTime(startDate)} to ${leaveStore.formatDateTime(endDate)} (${days} ${days === 1 ? 'day' : 'days'})`
      return `
        <div class="h-full flex items-center text-xs font-medium text-slate-600 dark:text-gray-400">
          ${duration}
        </div>
      `
    },
  },
  {
    headerName: 'Reason',
    field: 'reason',
    flex: 1,
    filter: true,
    cellRenderer: (params: any) => {
      const reason = params.value || ''
      const comments = params.data.comments ? ` — ${params.data.comments}` : ''
      return `
        <div class="h-full flex items-center overflow-hidden text-xs font-medium text-slate-600 dark:text-gray-400">
          <span class="truncate max-w-full" title="${reason}${comments}">
            ${reason}${comments}
          </span>
        </div>
      `
    },
  },
  {
    headerName: 'Status',
    field: 'status',
    width: 130,
    filter: true,
    cellRenderer: (params: any) => {
      const textColorClass = getStatusBadgeClasses(params.value) // Ensure this returns direct text utility classes now
      return `
        <div class="h-full flex items-center text-xs font-bold tracking-wide uppercase ${textColorClass}">
          ${params.value}
        </div>
      `
    },
  },
]

const columnDefsEmployee = [
  ...columnDefs,
  {
    headerName: 'Actions',
    field: 'actions',
    width: 140,
    cellRenderer: () => {
      return `
        <div class="h-full flex items-center gap-3 text-xs font-medium">
          <button id="btn-edit" class="text-slate-600 hover:text-slate-900 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer">Edit</button>
          <button id="btn-delete" class="text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 transition-colors cursor-pointer">Delete</button>
        </div>
      `
    },
    onCellClicked: (params: any) => {
      const targetId = (params.event.target as HTMLElement).id
      if (targetId === 'btn-edit') {
        leaveStore.editRequest(params.data)
      } else if (targetId === 'btn-delete') {
        leaveStore.deleteRequest(params.data.id)
      }
    },
  },
]

const colomnDefsAdmin = [
  ...columnDefs,
  {
    headerName: 'Actions',
    field: 'actions',
    width: 210,
    cellRenderer: () => {
      return `
        <div class="h-full flex items-center gap-3 text-xs font-medium">
          <button id="btn-approve" class="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors cursor-pointer">Approve</button>
          <button id="btn-reject" class="text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 transition-colors cursor-pointer">Reject</button>
          <button id="btn-view" class="text-slate-600 hover:text-slate-900 dark:text-gray-400 dark:hover:text-white transition-colors cursor-pointer">View</button>
        </div>
      `
    },
    onCellClicked: (params: any) => {
      const targetId = (params.event.target as HTMLElement).id
      if (targetId === 'btn-approve') {
        leaveStore.approveRequest(params.data.id)
      } else if (targetId === 'btn-reject') {
        leaveStore.rejectRequest(params.data.id)
      } else if (targetId === 'btn-view') {
        leaveStore.viewRequest(params.data)
      }
    },
  },
]

const onGridReady = () => {}

const totalPages = computed(() =>
  Math.max(
    1,
    leaveStore.pagination.totalPages ||
      Math.ceil(leaveStore.pagination.totalRecords / leaveStore.filters.limit),
  ),
)

const visiblePages = computed<(number | '...')[]>(() => {
  const total = totalPages.value
  const current = leaveStore.filters.page
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const pages: (number | '...')[] = [1]
  if (current > 3) pages.push('...')
  for (let p = Math.max(2, current - 1); p <= Math.min(total - 1, current + 1); p++) pages.push(p)
  if (current < total - 2) pages.push('...')
  pages.push(total)
  return pages
})

const goToPage = async (page: number) => {
  if (page < 1 || page > totalPages.value || leaveStore.isLoading) return
  leaveStore.filters.page = page
  await leaveStore.fetchLeaveRequests()
}

const onPageSizeChange = async () => {
  leaveStore.filters.page = 1
  await leaveStore.fetchLeaveRequests()
}

onMounted(() => {
  leaveStore.fetchLeaveRequests()
  leaveStore.fetchStats()
})
</script>
