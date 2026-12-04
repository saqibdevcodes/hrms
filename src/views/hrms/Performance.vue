<template>
  <component :is="authStore.isSuperAdmin ? SuperAdminLayout : ''">
    <div
      class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6"
    >
      <div class="flex items-center justify-between mb-6">
        <h4 class="text-lg font-semibold text-gray-800 dark:text-white/90">
          Performance Management
        </h4>
        <button class="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400">
          Add Review
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <h5 class="text-sm font-medium text-green-800 dark:text-green-300">Excellent</h5>
          <p class="text-2xl font-bold text-green-900 dark:text-green-200">
            {{ performanceStore.stats.excellent }}
          </p>
        </div>
        <div class="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <h5 class="text-sm font-medium text-blue-800 dark:text-blue-300">Good</h5>
          <p class="text-2xl font-bold text-blue-900 dark:text-blue-200">
            {{ performanceStore.stats.good }}
          </p>
        </div>
        <div class="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg">
          <h5 class="text-sm font-medium text-yellow-800 dark:text-yellow-300">
            Needs Improvement
          </h5>
          <p class="text-2xl font-bold text-yellow-900 dark:text-yellow-200">
            {{ performanceStore.stats.needsImprovement }}
          </p>
        </div>
        <div class="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
          <h5 class="text-sm font-medium text-purple-800 dark:text-purple-300">Avg Rating</h5>
          <p class="text-2xl font-bold text-purple-900 dark:text-purple-200">
            {{ performanceStore.stats.avgRating }}/5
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
                Review Period
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300"
              >
                Overall Rating
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300"
              >
                Goals Met
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300"
              >
                Manager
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
            <tr v-for="review in performanceStore.performanceReviews" :key="review.id">
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="ml-4">
                    <div class="text-sm font-medium text-gray-900 dark:text-white">
                      {{ review.employeeName }}
                    </div>
                    <div class="text-sm text-gray-500 dark:text-gray-400">
                      {{ review.position }}
                    </div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-white">{{ review.reviewPeriod }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="flex items-center">
                  <div class="flex">
                    <span
                      v-for="star in 5"
                      :key="star"
                      :class="star <= review.rating ? 'text-yellow-400' : 'text-gray-300'"
                      class="text-sm"
                      >★</span
                    >
                  </div>
                  <span class="ml-2 text-sm text-gray-900 dark:text-white"
                    >{{ review.rating }}/5</span
                  >
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-white">
                  {{ review.goalsMet }}/{{ review.totalGoals }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-white">{{ review.manager }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="
                    performanceStore.getStatusClass(review.status) +
                    ' px-2 inline-flex text-xs leading-5 font-semibold rounded-full'
                  "
                >
                  {{ review.status }}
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
                    v-if="review.status === 'Draft'"
                    >Complete</a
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
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import { usePerformanceStore } from '@/stores/performanceStore'
import { useAuthStore } from '@/stores/authStore'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'

const authStore = useAuthStore()
const performanceStore = usePerformanceStore()
</script>
