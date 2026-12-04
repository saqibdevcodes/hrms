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
    <div class="p-6 bg-gray-50 min-h-screen dark:bg-gray-900">
      <div class="mb-8">
        <!-- Page Header -->
        <div
          class="bg-white dark:bg-gray-800 rounded-md shadow-sm border border-gray-200 dark:border-gray-700 p-6"
        >
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Loan Management</h1>
              <p class="text-gray-600 dark:text-gray-300 mt-1">
                {{
                  authStore.isAdmin || authStore.isHR
                    ? 'Manage all employee loan requests'
                    : 'View and manage your loan requests'
                }}
              </p>
            </div>
            <!-- v-if="authStore.isEmployee" -->
            <button
              @click="showCreateModal = true"
              class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
            >
              Request Loan
            </button>
          </div>
        </div>
      </div>

      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div
          class="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-900/30"
        >
          <h5 class="text-sm font-medium text-blue-800 dark:text-blue-300">Pending Requests</h5>
          <p class="text-2xl font-bold text-blue-900 dark:text-blue-200">
            <!-- {{ statsLoading ? '...' : stats.pending }} -->
          </p>
        </div>
        <div
          class="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-900/30"
        >
          <h5 class="text-sm font-medium text-green-800 dark:text-green-300">Approved</h5>
          <p class="text-2xl font-bold text-green-900 dark:text-green-200">
            <!-- {{ statsLoading ? '...' : stats.approved }} -->
          </p>
        </div>
        <div
          class="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg border border-red-200 dark:border-red-900/30"
        >
          <h5 class="text-sm font-medium text-red-800 dark:text-red-300">Rejected</h5>
          <p class="text-2xl font-bold text-red-900 dark:text-red-200">
            <!-- {{ statsLoading ? '...' : stats.rejected }} -->
          </p>
        </div>
        <div
          class="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg border border-purple-200 dark:border-purple-900/30"
        >
          <h5 class="text-sm font-medium text-purple-800 dark:text-purple-300">On Leave Today</h5>
          <p class="text-2xl font-bold text-purple-900 dark:text-purple-200">
            <!-- {{ statsLoading ? '...' : stats.onLeave }} -->
          </p>
        </div>
      </div>

      <!-- Filters and Search -->
      <div
        class="bg-white dark:bg-gray-800 rounded-md shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6"
      >
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <!-- Search -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Search
            </label>
            <input
              v-model="filters.search"
              @input="debouncedFetch"
              type="text"
              placeholder="Search by employee name or reason..."
              class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <!-- Status Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Status
            </label>
            <select
              v-model="filters.status"
              @change="loanStore.fetchLoanRecords"
              class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <!-- Sort -->
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Sort By
            </label>
            <select
              v-model="filters.sortBy"
              @change="loanStore.fetchLoanRecords"
              class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="createdAt">Date Created</option>
              <option value="startDate">Start Date</option>
              <option value="endDate">End Date</option>
              <option value="status">Status</option>
            </select>
          </div>
        </div>
      </div>

      <!-- loan requests table -->
      <div
        class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6"
      >
        <div class="flex items-center justify-between mb-6">
          <h4 class="text-lg font-semibold text-gray-800 dark:text-white/90">Loan Requests</h4>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
            <thead class="bg-gray-50 dark:bg-gray-800">
              <tr>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400"
                >
                  Sr. No.
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400"
                >
                  Amount
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400"
                >
                  Reason
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400"
                >
                  Tenure
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400"
                >
                  Status
                </th>
                <th
                  class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody class="bg-white dark:bg-gray-800">
              <tr
                v-for="loanRequest in loanStore.loanRecords"
                :key="loanRequest.id"
                class="hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <td class="px-6 py-4 whitespace-nowrap">{{ loanRequest.id }}</td>
                <td class="px-6 py-4 whitespace-nowrap">{{ loanRequest.amount }}</td>
                <td class="px-6 py-4 whitespace-nowrap">{{ loanRequest.reason }}</td>
                <td class="px-6 py-4 whitespace-nowrap">{{ loanRequest.tenure }} months</td>
                <td class="px-6 py-4 whitespace-nowrap">{{ loanRequest.status }}</td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <button class="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400">
                    View
                  </button>

                  <button class="text-sm text-green-600 hover:text-green-800 dark:text-green-400">
                    Approve
                  </button>
                  <button class="text-sm text-red-600 hover:text-red-800 dark:text-red-400">
                    Reject
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- create loan request modal -->
        <div
          class="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center"
          v-if="showCreateModal"
          @click.self="showCreateModal = false"
        >
          <div
            class="max-h-[90vh] w-full max-w-md overflow-y-auto bg-white dark:bg-gray-800 rounded-md shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          >
            <h2 class="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Create Loan Request
            </h2>

            <form @submit.prevent="loanStore.createLoanRecord(loanForm)">
              <FormInfoNote guide="loan" class="mb-4" />
              <div class="mb-4">
                <label
                  for="amount"
                  class="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >Amount</label
                >
                <input
                  type="number"
                  id="amount"
                  v-model="loanForm.amount"
                  class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>

              <div class="mb-4">
                <label
                  for="tenure"
                  class="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >Tenure</label
                >
                <input
                  type="number"
                  id="tenure"
                  v-model="loanForm.tenure"
                  class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>

              <div class="mb-4">
                <label
                  for="reason"
                  class="block text-sm font-medium text-gray-700 dark:text-gray-300"
                  >Reason</label
                >
                <input
                  type="text"
                  id="reason"
                  v-model="loanForm.reason"
                  class="w-full rounded-lg border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>

              <div class="mb-4"></div>

              <button>Submit</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { reactive } from 'vue'
import { ref } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import { useLoanStore } from '../../stores/loan'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'

const loanStore = useLoanStore()
let debounceTimer: ReturnType<typeof setTimeout>

const authStore = useAuthStore()

const filters = reactive({
  search: '',
  status: '',
  loanType: '',
  sortBy: 'createdAt',
  sortOrder: 'desc' as 'asc' | 'desc',
  page: 1,
  limit: 10,
})

const showCreateModal = ref(false)

const loanForm = reactive({
  employeeId: authStore.currentUser?.id || '',
  amount: 0,
  tenure: 0,
  reason: '',
})

const debouncedFetch = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    filters.page = 1
    loanStore.fetchLoanRecords()
  }, 300)
}
</script>
