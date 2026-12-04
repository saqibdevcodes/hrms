<template>
  <component :is="authStore.isSuperAdmin ? SuperAdminLayout : ''">
    <div
      class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] md:p-6"
    >
      <div class="flex items-center justify-between mb-6">
        <h4 class="text-lg font-semibold text-gray-800 dark:text-white/90">
          ZKTeco Live Attendance Test
        </h4>
        <div class="flex items-center space-x-2">
          <div :class="['w-2 h-2 rounded-full', isConnected ? 'bg-green-500' : 'bg-red-500']"></div>
          <span class="text-xs text-gray-500 dark:text-gray-400">
            {{ isConnected ? 'Connected' : 'Disconnected' }}
          </span>
        </div>
      </div>

      <div
        class="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mb-6"
      >
        <h5 class="text-sm font-medium text-yellow-800 dark:text-yellow-300 mb-2">
          Test Live Attendance Updates
        </h5>
        <p class="text-xs text-yellow-700 dark:text-yellow-400 mb-4">
          Use these buttons to simulate ZKTeco device attendance events. This will trigger real-time
          updates in the attendance page.
        </p>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="space-y-3">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Employee ID (ZKTeco Internal ID)
            </label>
            <input
              v-model="testEmployeeId"
              type="text"
              placeholder="e.g., 1, 2, 3"
              class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div class="space-y-3">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Action
            </label>
            <div class="flex space-x-2">
              <button
                @click="simulateCheckIn"
                :disabled="!testEmployeeId || loading"
                class="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-md text-sm"
              >
                {{ loading ? 'Processing...' : 'Check In' }}
              </button>
              <button
                @click="simulateCheckOut"
                :disabled="!testEmployeeId || loading"
                class="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-md text-sm"
              >
                {{ loading ? 'Processing...' : 'Check Out' }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <h5 class="text-sm font-medium text-gray-800 dark:text-gray-200 mb-3">Instructions:</h5>
        <ul class="text-xs text-gray-600 dark:text-gray-400 space-y-1">
          <li>1. Make sure you have employees in your system with employee IDs</li>
          <li>2. Enter a valid employee ID (usually numeric: 1, 2, 3, etc.)</li>
          <li>3. Click "Check In" or "Check Out" to simulate device activity</li>
          <li>4. Check the Attendance page to see live updates</li>
          <li>5. The system will automatically create/update attendance records</li>
        </ul>
      </div>

      <div v-if="logs.length > 0" class="mt-6">
        <h5 class="text-sm font-medium text-gray-800 dark:text-gray-200 mb-3">
          Test Activity Log:
        </h5>
        <div
          class="bg-gray-900 text-green-400 p-4 rounded-lg text-xs font-mono max-h-64 overflow-y-auto"
        >
          <div v-for="log in logs" :key="log.timestamp" class="mb-1">
            [{{ new Date(log.timestamp).toLocaleTimeString() }}] {{ log.message }}
          </div>
        </div>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import { useAuthStore } from '@/stores/authStore'
import { useAttendanceStore } from '@/stores/attendanceStore'
import { notify } from '../../utils/notifications'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'

const authStore = useAuthStore()
const attendanceStore = useAttendanceStore()

const testEmployeeId = ref('')
const loading = ref(false)
const logs = ref<Array<{ timestamp: string; message: string }>>([])
const isConnected = ref(false)

// Initialize socket connection
// onMounted(() => {
//   // Socket initialization logic removed
// })

// onUnmounted(() => {
//   // Socket cleanup logic removed
// })

const addLog = (message: string) => {
  logs.value.unshift({
    timestamp: new Date().toISOString(),
    message,
  })

  // Keep only last 50 logs
  if (logs.value.length > 50) {
    logs.value = logs.value.slice(0, 50)
  }
}

const simulateAttendance = async (checkType: 'check_in' | 'check_out') => {
  if (!testEmployeeId.value.trim()) {
    notify.error('Please enter an employee ID')
    return
  }

  loading.value = true

  try {
    addLog(`Simulating ${checkType} for employee ID: ${testEmployeeId.value}`)

    // For testing, we'll call the backend API directly to simulate device communication
    const response = await fetch('/api/v1/zkteco/test/simulate-attendance', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('authToken')}`,
      },
      body: JSON.stringify({
        employeeId: testEmployeeId.value,
        checkType: checkType,
        deviceIp: '192.168.2.202',
        verifyType: 1,
      }),
    })

    if (response.ok) {
      const result = await response.json()
      addLog(`✅ Success: ${result.message || 'Attendance recorded'}`)
      notify.success(`${checkType.replace('_', ' ')} recorded successfully`)
    } else {
      const error = await response.json()
      addLog(`❌ Error: ${error.message || 'Failed to record attendance'}`)
      notify.error(error.message || 'Failed to record attendance')
    }
  } catch (error) {
    console.error('Error simulating attendance:', error)
    addLog(`❌ Network Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    notify.error('Network error occurred')
  } finally {
    loading.value = false
  }
}

const simulateCheckIn = () => simulateAttendance('check_in')
const simulateCheckOut = () => simulateAttendance('check_out')
</script>
