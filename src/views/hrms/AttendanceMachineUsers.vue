<template>
  <component :is="authStore.isSuperAdmin ? SuperAdminLayout : ''">
    <div
      class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6"
    >
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center space-x-4">
          <h4 class="text-lg font-semibold text-gray-800 dark:text-white/90">
            Attendance Machine Users
          </h4>
          <div class="flex items-center space-x-2">
            <div
              :class="['w-2 h-2 rounded-full', loading ? 'bg-yellow-500' : 'bg-green-500']"
            ></div>
            <span class="text-xs text-gray-500 dark:text-gray-400">
              {{ loading ? 'Loading...' : `${uniqueUsers.length} Users Found` }}
            </span>
          </div>
        </div>
        <div class="flex items-center space-x-2">
          <button
            @click="refreshData"
            :disabled="loading"
            class="text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 disabled:opacity-50"
          >
            {{ loading ? 'Loading...' : 'Refresh' }}
          </button>
        </div>
      </div>

      <!-- Statistics -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div class="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <h5 class="text-sm font-medium text-blue-800 dark:text-blue-300">Total Users</h5>
          <p class="text-2xl font-bold text-blue-900 dark:text-blue-200">
            {{ uniqueUsers.length }}
          </p>
        </div>
        <div class="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg">
          <h5 class="text-sm font-medium text-green-800 dark:text-green-300">Users with Records</h5>
          <p class="text-2xl font-bold text-green-900 dark:text-green-200">
            {{ usersWithData.length }}
          </p>
        </div>
        <div class="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
          <h5 class="text-sm font-medium text-purple-800 dark:text-purple-300">System Linked</h5>
          <p class="text-2xl font-bold text-purple-900 dark:text-purple-200">
            {{ linkedUsers.length }}
          </p>
        </div>
        <div class="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg">
          <h5 class="text-sm font-medium text-red-800 dark:text-red-300">Unlinked Users</h5>
          <p class="text-2xl font-bold text-red-900 dark:text-red-200">
            {{ unlinkedUsers.length }}
          </p>
        </div>
      </div>

      <!-- Users Table -->
      <div class="overflow-auto">
        <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead class="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                Employee ID
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                Name
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                System Status
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                Total Records
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                Last Activity
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                Device ID
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700">
            <tr v-if="loading">
              <td colspan="7" class="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                Loading users...
              </td>
            </tr>
            <tr v-else-if="uniqueUsers.length === 0">
              <td colspan="7" class="px-6 py-4 text-center text-gray-500 dark:text-gray-400">
                No users found in attendance machine
              </td>
            </tr>
            <tr
              v-else
              v-for="user in uniqueUsers"
              :key="user.employeeId"
              class="hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm font-medium text-gray-900 dark:text-white">
                  {{ user.employeeId }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-white">
                  {{ user.name || `Employee ${user.employeeId}` }}
                </div>
                <div v-if="user.email" class="text-xs text-gray-500 dark:text-gray-400">
                  {{ user.email }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="[
                    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                    user.isLinked
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
                  ]"
                >
                  {{ user.isLinked ? 'Linked' : 'Unlinked' }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-white">
                  {{ user.totalRecords }}
                </div>
                <div class="text-xs text-gray-500 dark:text-gray-400">
                  {{ user.checkIns }} check-ins, {{ user.checkOuts }} check-outs
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900 dark:text-white">
                  {{ user.lastActivity ? formatDate(user.lastActivity) : 'No activity' }}
                </div>
                <div v-if="user.lastActivity" class="text-xs text-gray-500 dark:text-gray-400">
                  {{ formatTime(user.lastActivity) }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-600 dark:text-gray-400">
                  {{ user.deviceId || 'N/A' }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button
                  v-if="!user.isLinked"
                  @click="createEmployee(user)"
                  class="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium px-3 py-1 rounded border border-blue-300 hover:bg-blue-50 dark:border-blue-600 dark:hover:bg-blue-900/20"
                >
                  Create Employee
                </button>
                <span v-else class="text-green-600 dark:text-green-400 text-sm"> ✓ Linked </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import { onMounted, computed, ref } from 'vue'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import zktecoService from '@/services/zktecoService'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'

const authStore = useAuthStore()

// Reactive data
const loading = ref(false)
const machineUsers = ref<any[]>([])

// User data structure
interface MachineUser {
  employeeId: string
  name?: string
  email?: string
  isLinked: boolean
  totalRecords: number
  checkIns: number
  checkOuts: number
  lastActivity?: string
  deviceId?: string
}

// Computed properties
const uniqueUsers = computed(() => {
  const userMap = new Map<string, MachineUser>()

  machineUsers.value.forEach((record) => {
    const employeeId = record.employeeId

    if (!userMap.has(employeeId)) {
      userMap.set(employeeId, {
        employeeId,
        name: record.employee?.name,
        email: record.employee?.email,
        isLinked: !!record.employee,
        totalRecords: 0,
        checkIns: 0,
        checkOuts: 0,
        lastActivity: record.timestamp,
        deviceId: record.deviceId,
      })
    }

    const user = userMap.get(employeeId)!
    user.totalRecords++

    if (record.checkType === 'check_in') {
      user.checkIns++
    } else if (record.checkType === 'check_out') {
      user.checkOuts++
    }

    // Update last activity if this record is more recent
    if (!user.lastActivity || new Date(record.timestamp) > new Date(user.lastActivity)) {
      user.lastActivity = record.timestamp
    }
  })

  return Array.from(userMap.values()).sort((a, b) => a.employeeId.localeCompare(b.employeeId))
})

const usersWithData = computed(() => uniqueUsers.value.filter((user) => user.totalRecords > 0))
const linkedUsers = computed(() => uniqueUsers.value.filter((user) => user.isLinked))
const unlinkedUsers = computed(() => uniqueUsers.value.filter((user) => !user.isLinked))

// Methods
const fetchMachineUsers = async () => {
  loading.value = true
  try {
    console.log('🔄 Fetching all machine users...')

    // Fetch all ZKTeco records to get unique users
    const response = await zktecoService.getAllZKTecoRecords({
      limit: 10000, // Get all records
    })

    machineUsers.value = response.records || []
    console.log(`✅ Found ${uniqueUsers.value.length} unique users in machine`)
  } catch (error) {
    console.error('❌ Error fetching machine users:', error)
  } finally {
    loading.value = false
  }
}

const refreshData = async () => {
  await fetchMachineUsers()
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

const formatTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString()
}

// Create employee for unlinked user
const createEmployee = async (user: MachineUser) => {
  try {
    const firstName = prompt(`Enter first name for Employee ID ${user.employeeId}:`)
    if (!firstName) return

    const lastName = prompt(`Enter last name for Employee ID ${user.employeeId}:`)
    if (!lastName) return

    const email =
      prompt(`Enter email for Employee ID ${user.employeeId} (optional):`) ||
      `${user.employeeId}@company.com`

    // Call backend API to create employee
    const response = await fetch('/api/v1/zkteco/employees/create-from-zkteco', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`,
      },
      body: JSON.stringify({
        employeeId: user.employeeId,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
      }),
    })

    const result = await response.json()

    if (result.success) {
      alert(`✅ Employee created successfully: ${result.data.employee.name}`)
      // Reload the data to update the UI
      await fetchMachineUsers()
    } else {
      alert(`❌ Error: ${result.message}`)
    }
  } catch (error) {
    console.error('Error creating employee:', error)
    alert('❌ Failed to create employee. Please try again.')
  }
}

// Initialize data on mount
onMounted(async () => {
  if (authStore.isAdmin || authStore.isHR) {
    await fetchMachineUsers()
  }
})
</script>
