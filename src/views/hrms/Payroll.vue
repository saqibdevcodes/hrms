<template>
  <component :is="authStore.isSuperAdmin ? SuperAdminLayout : ''">
    <div
      class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6"
    >
      <div class="flex items-center justify-between mb-6">
        <h4 class="text-lg font-semibold text-gray-800 dark:text-white/90">Payroll Management</h4>
        <button class="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400">
          Generate Payroll
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <h5 class="text-sm font-medium text-green-800 dark:text-green-300">Total Payroll</h5>
          <p class="text-2xl font-bold text-green-900 dark:text-green-200">
            ${{ payrollStore.stats.totalPayroll.toLocaleString() }}
          </p>
        </div>
        <div class="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <h5 class="text-sm font-medium text-blue-800 dark:text-blue-300">Processed</h5>
          <p class="text-2xl font-bold text-blue-900 dark:text-blue-200">
            {{ payrollStore.stats.processed }}
          </p>
        </div>
        <div class="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
          <h5 class="text-sm font-medium text-yellow-800 dark:text-yellow-300">Pending</h5>
          <p class="text-2xl font-bold text-yellow-900 dark:text-yellow-200">
            {{ payrollStore.stats.pending }}
          </p>
        </div>
        <div class="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
          <h5 class="text-sm font-medium text-purple-800 dark:text-purple-300">Avg Salary</h5>
          <p class="text-2xl font-bold text-purple-900 dark:text-purple-200">
            ${{ payrollStore.stats.avgSalary.toLocaleString() }}
          </p>
        </div>
      </div>

      <div class="overflow-auto">
        <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead class="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300"
              >
                Employee
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300"
              >
                Basic Salary
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300"
              >
                Overtime
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300"
              >
                Deductions
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300"
              >
                Net Pay
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300"
              >
                Status
              </th>
              <th scope="col" class="relative px-6 py-3">
                <span class="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200 dark:bg-gray-900 dark:divide-gray-700">
            <tr v-for="payroll in payrollStore.payrollRecords" :key="payroll.id">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900 dark:text-white">
                      {{ payroll.employeeName }}
                    </div>
                    <div class="text-sm text-gray-500 dark:text-gray-400">
                      {{ payroll.employeeId }}
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-white">
                  ${{ payroll.basicSalary.toLocaleString() }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-white">
                  ${{ payroll.overtime.toLocaleString() }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-white">
                  ${{ payroll.deductions.toLocaleString() }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-semibold text-gray-900 dark:text-white">
                  ${{ payroll.netPay.toLocaleString() }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="
                    payrollStore.getStatusClass(payroll.status) +
                    ' px-2 inline-flex text-xs leading-5 font-semibold rounded-full'
                  "
                >
                  {{ payroll.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <div class="flex space-x-2">
                  <a href="#" class="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400"
                    >View</a
                  >
                  <a
                    href="#"
                    class="text-green-600 hover:text-green-900 dark:text-green-400"
                    v-if="payroll.status === 'Pending'"
                    >Process</a
                  >
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import { usePayrollStore } from '@/stores/payrollStore'

const authStore = useAuthStore()
const payrollStore = usePayrollStore()
</script>
