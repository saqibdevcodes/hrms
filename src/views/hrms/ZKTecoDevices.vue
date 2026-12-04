<template>
  <component :is="authStore.isSuperAdmin ? SuperAdminLayout : ''">
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">ZKTeco Device Management</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-1">
            Manage biometric attendance devices and sync data
          </p>
        </div>
        <div class="flex gap-3">
          <button
            @click="syncAllData"
            :disabled="isSyncing"
            class="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg flex items-center gap-2"
          >
            <svg v-if="isSyncing" class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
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
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              ></path>
            </svg>
            <RefreshIcon v-else class="h-4 w-4" />
            {{ isSyncing ? 'Syncing...' : 'Sync All Data' }}
          </button>
          <button
            @click="showAddDeviceModal = true"
            class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
          >
            <PlusIcon class="h-4 w-4" />
            Add Device
          </button>
        </div>
      </div>

      <!-- Statistics Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          class="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-600 dark:text-gray-400 text-sm">Total Devices</p>
              <p class="text-2xl font-bold text-gray-900 dark:text-white">{{ devices.length }}</p>
            </div>
            <div class="bg-blue-100 dark:bg-blue-900 p-3 rounded-lg">
              <CpuChipIcon class="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div
          class="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-600 dark:text-gray-400 text-sm">Online Devices</p>
              <p class="text-2xl font-bold text-green-600">{{ onlineDevicesCount }}</p>
            </div>
            <div class="bg-green-100 dark:bg-green-900 p-3 rounded-lg">
              <CheckCircleIcon class="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div
          class="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-600 dark:text-gray-400 text-sm">Offline Devices</p>
              <p class="text-2xl font-bold text-red-600">{{ offlineDevicesCount }}</p>
            </div>
            <div class="bg-red-100 dark:bg-red-900 p-3 rounded-lg">
              <XCircleIcon class="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </div>

        <div
          class="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700"
        >
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-600 dark:text-gray-400 text-sm">Last Sync</p>
              <p class="text-sm font-medium text-gray-900 dark:text-white">
                {{ lastSyncTime || 'Never' }}
              </p>
            </div>
            <div class="bg-purple-100 dark:bg-purple-900 p-3 rounded-lg">
              <ClockIcon class="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      <!-- Devices List -->
      <div class="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
        <div class="p-6">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Registered Devices
          </h2>

          <div v-if="loading" class="flex justify-center py-8">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>

          <div v-else-if="devices.length === 0" class="text-center py-8">
            <CpuChipIcon class="mx-auto h-12 w-12 text-gray-400" />
            <h3 class="mt-2 text-sm font-medium text-gray-900 dark:text-white">No devices</h3>
            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Get started by adding a ZKTeco device.
            </p>
          </div>

          <div v-else class="space-y-4">
            <div
              v-for="device in devices"
              :key="device.id"
              class="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
            >
              <!-- {{ device }} -->
              <div class="flex items-center space-x-4">
                <div class="flex-shrink-0">
                  <div
                    :class="[
                      'w-3 h-3 rounded-full',
                      device.status === 'online' ? 'bg-green-500' : 'bg-red-500',
                    ]"
                  ></div>
                </div>
                <div>
                  <h3 class="text-sm font-medium text-gray-900 dark:text-white">
                    {{ device.name }}
                  </h3>
                  <p class="text-sm text-gray-500 dark:text-gray-400">
                    {{ device.ip }}:{{ device.port }}
                    <span v-if="device.model" class="ml-2">• {{ device.model }}</span>
                  </p>
                  <p v-if="device.lastSeen" class="text-xs text-gray-400">
                    Last seen: {{ formatDateTime(device.lastSeen) }}
                  </p>
                </div>
              </div>

              <div class="flex items-center space-x-2">
                <span
                  :class="[
                    'px-2 py-1 text-xs font-medium rounded-full',
                    device.status === 'online'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
                  ]"
                >
                  {{ device.status === 'online' ? 'Online' : 'Offline' }}
                </span>

                <div class="flex items-center space-x-1">
                  <button
                    @click="syncDeviceData(device.id)"
                    class="p-2 text-gray-400 hover:text-blue-600 rounded"
                    title="Sync Data"
                  >
                    <RefreshIcon class="h-4 w-4" />
                  </button>
                  <button
                    @click="openAddEmployeeModal(device)"
                    class="p-2 text-gray-400 hover:text-blue-600 rounded"
                    title="Add Employee"
                  >
                    <UserPlusIcon class="h-4 w-4" />
                  </button>
                  <button
                    @click="uploadEmployeesToDevice(device.id)"
                    class="p-2 text-gray-400 hover:text-green-600 rounded"
                    title="Upload All Employees"
                  >
                    <UserGroupIcon class="h-4 w-4" />
                  </button>
                  <button
                    @click="showDeviceInfo(device)"
                    class="p-2 text-gray-400 hover:text-purple-600 rounded"
                    title="Device Info"
                  >
                    <InformationCircleIcon class="h-4 w-4" />
                  </button>
                  <button
                    @click="removeDevice(device.id)"
                    class="p-2 text-gray-400 hover:text-red-600 rounded"
                    title="Remove Device"
                  >
                    <TrashIcon class="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Add Employee Modal -->
      <div
        v-if="showAddEmployeeModal"
        class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50"
      >
        <div
          class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white dark:bg-gray-800"
        >
          <div class="mt-3">
            <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Add Employee to {{ selectedDevice?.name }}
            </h3>
            <form @submit.prevent="addEmployeeToDevice" class="space-y-4">
              <FormInfoNote guide="deviceEmployee" />
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Employee ID *
                </label>
                <input
                  v-model="newEmployee.employeeId"
                  type="text"
                  required
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="100105"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  First Name *
                </label>
                <input
                  v-model="newEmployee.firstName"
                  type="text"
                  required
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Saqib"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Last Name *
                </label>
                <input
                  v-model="newEmployee.firstName"
                  type="text"
                  required
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Javaid"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Employee Number *
                </label>
                <input
                  v-model="newEmployee.employeeNumber"
                  type="text"
                  required
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="100105"
                />
              </div>

              <div class="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  @click="showAddEmployeeModal = false"
                  class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 border border-gray-300 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Add Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Add Device Modal -->
      <div
        v-if="showAddDeviceModal"
        class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50"
      >
        <div
          class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white dark:bg-gray-800"
        >
          <div class="mt-3">
            <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Add ZKTeco Device
            </h3>
            <form @submit.prevent="addDevice" class="space-y-4">
              <FormInfoNote guide="device" />
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Device ID *
                </label>
                <input
                  v-model="newDevice.id"
                  type="text"
                  required
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="uface800_001"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Device Name *
                </label>
                <input
                  v-model="newDevice.name"
                  type="text"
                  required
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="UFace 800 Main Entry"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  IP Address *
                </label>
                <input
                  v-model="newDevice.ip"
                  type="text"
                  required
                  pattern="^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="192.168.2.202"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Port
                </label>
                <input
                  v-model.number="newDevice.port"
                  type="number"
                  min="1"
                  max="65535"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="4370"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Model
                </label>
                <input
                  v-model="newDevice.model"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="UFace 800"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Device Password
                </label>
                <input
                  v-model="newDevice.password"
                  type="password"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="888888"
                />
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Serial Number
                </label>
                <input
                  v-model="newDevice.serialNumber"
                  type="text"
                  class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Serial number"
                />
              </div>

              <div class="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  @click="showAddDeviceModal = false"
                  class="px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  :disabled="isAdding"
                  class="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-md"
                >
                  {{ isAdding ? 'Adding...' : 'Add Device' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Device Info Modal -->
      <div
        v-if="showInfoModal"
        class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50"
      >
        <div
          class="relative top-20 mx-auto p-5 border max-w-2xl shadow-lg rounded-md bg-white dark:bg-gray-800"
        >
          <div class="mt-3">
            <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Device Information
            </h3>
            <div v-if="selectedDevice" class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >Name</label
                  >
                  <p class="text-sm text-gray-900 dark:text-white">{{ selectedDevice.name }}</p>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >Status</label
                  >
                  <span
                    :class="[
                      'inline-flex px-2 py-1 text-xs font-medium rounded-full',
                      selectedDevice.status === 'online'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
                    ]"
                  >
                    {{ selectedDevice.status === 'online' ? 'Online' : 'Offline' }}
                  </span>
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >IP Address</label
                  >
                  <p class="text-sm text-gray-900 dark:text-white">
                    {{ selectedDevice.ip }}:{{ selectedDevice.port }}
                  </p>
                </div>
                <div v-if="selectedDevice.model">
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >Model</label
                  >
                  <p class="text-sm text-gray-900 dark:text-white">{{ selectedDevice.model }}</p>
                </div>
                <div v-if="selectedDevice.serialNumber">
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >Serial Number</label
                  >
                  <p class="text-sm text-gray-900 dark:text-white">
                    {{ selectedDevice.serialNumber }}
                  </p>
                </div>
                <div v-if="selectedDevice.lastSeen">
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300"
                    >Last Seen</label
                  >
                  <p class="text-sm text-gray-900 dark:text-white">
                    {{ formatDateTime(selectedDevice.lastSeen) }}
                  </p>
                </div>
              </div>

              <div v-if="selectedDevice.info" class="mt-6">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                  >Device Information</label
                >
                <pre
                  class="text-xs bg-gray-100 dark:bg-gray-700 p-3 rounded overflow-auto max-h-40"
                  >{{ JSON.stringify(selectedDevice.info, null, 2) }}</pre
                >
              </div>

              <div class="flex justify-end space-x-3 pt-4">
                <button
                  @click="clearDeviceData(selectedDevice.id)"
                  class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md"
                >
                  Clear Device Data
                </button>
                <button
                  @click="showInfoModal = false"
                  class="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </component>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { ref, computed, onMounted } from 'vue'
import zktecoService, { type ZKTecoDevice } from '../../services/zktecoService'
import { notify } from '../../utils/notifications'
import { useAuthStore } from '../../stores/authStore'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import {
  CpuChipIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  PlusIcon,
  RefreshIcon,
  UserPlusIcon,
  UserGroupIcon,
  InformationCircleIcon,
  TrashIcon,
} from '../../icons'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'

// Store
const authStore = useAuthStore()

// Reactive data
const devices = ref<ZKTecoDevice[]>([])
const loading = ref(false)
const isSyncing = ref(false)
const isAdding = ref(false)
const showAddDeviceModal = ref(false)
const showAddEmployeeModal = ref(false)
const showInfoModal = ref(false)
const selectedDevice = ref<ZKTecoDevice | null>(null)
const lastSyncTime = ref<string | null>(null)

// New device form
const newDevice = ref({
  id: '',
  name: '',
  ip: '',
  port: 4370,
  password: '',
  model: '',
  serialNumber: '',
})

// New employee form
const newEmployee = ref({
  employeeId: '',
  firstName: '',
  lastName: '',
  employeeNumber: '',
})

// Computed properties
const onlineDevicesCount = computed(() => devices.value.filter((d) => d.status === 'online').length)

const offlineDevicesCount = computed(
  () => devices.value.filter((d) => d.status === 'offline').length,
)

// Methods
const fetchDevices = async () => {
  try {
    loading.value = true
    const response = await zktecoService.getDevices()
    devices.value = response.devices
  } catch (error) {
    console.error('Error fetching devices:', error)
    notify.error('Failed to fetch devices')
  } finally {
    loading.value = false
  }
}

const addDevice = async () => {
  try {
    isAdding.value = true
    await zktecoService.addDevice(newDevice.value)
    notify.success('Device added successfully')
    showAddDeviceModal.value = false
    resetNewDeviceForm()
    await fetchDevices()
  } catch (error) {
    console.error('Error adding device:', error)
    notify.error('Failed to add device')
  } finally {
    isAdding.value = false
  }
}

const removeDevice = async (deviceId: string) => {
  if (!confirm('Are you sure you want to remove this device?')) return

  try {
    await zktecoService.removeDevice(deviceId)
    notify.success('Device removed successfully')
    await fetchDevices()
  } catch (error) {
    console.error('Error removing device:', error)
    notify.error('Failed to remove device')
  }
}

const syncAllData = async () => {
  try {
    isSyncing.value = true
    await zktecoService.syncAttendanceData()
    lastSyncTime.value = new Date().toLocaleString()
    notify.success('Attendance data synced successfully')
    await fetchDevices() // Refresh device status
  } catch (error) {
    console.error('Error syncing data:', error)
    notify.error('Failed to sync attendance data')
  } finally {
    isSyncing.value = false
  }
}

const syncDeviceData = async (deviceId: string) => {
  try {
    await zktecoService.syncAttendanceData({ deviceId })
    notify.success('Device data synced successfully')
    await fetchDevices()
  } catch (error) {
    console.error('Error syncing device data:', error)
    notify.error('Failed to sync device data')
  }
}

const openAddEmployeeModal = (device: ZKTecoDevice) => {
  selectedDevice.value = device
  showAddEmployeeModal.value = true
}

const addEmployeeToDevice = async () => {
  if (!selectedDevice.value) return

  try {
    loading.value = true
    await zktecoService.uploadEmployeeToDevice({
      deviceId: selectedDevice.value.id,
      employeeId: newEmployee.value.employeeId,
      cardNumber: newEmployee.value.employeeNumber,
    })

    notify.success('Employee added to device successfully')
    showAddEmployeeModal.value = false

    // Reset form
    newEmployee.value = {
      employeeId: '',
      firstName: '',
      lastName: '',
      employeeNumber: '',
    }
  } catch (error) {
    console.error('Error adding employee to device:', error)
    notify.error('Failed to add employee to device')
  } finally {
    loading.value = false
  }
}

const uploadEmployeesToDevice = async (deviceId: string) => {
  if (!confirm('Upload all employees to this device? This may take a while.')) return

  try {
    const result = await zktecoService.uploadAllEmployeesToDevice(deviceId)
    notify.success(`Uploaded ${result.uploaded} employees successfully`)
  } catch (error) {
    console.error('Error uploading employees:', error)
    notify.error('Failed to upload employees to device')
  }
}

const showDeviceInfo = async (device: ZKTecoDevice) => {
  try {
    const info = await zktecoService.getDeviceInfo(device.id)
    selectedDevice.value = { ...device, ...info }
    showInfoModal.value = true
  } catch (error) {
    console.error('Error fetching device info:', error)
    selectedDevice.value = device
    showInfoModal.value = true
  }
}

const clearDeviceData = async (deviceId: string) => {
  if (
    !confirm(
      'Are you sure you want to clear all attendance data from this device? This action cannot be undone.',
    )
  )
    return

  try {
    await zktecoService.clearDeviceAttendance(deviceId)
    notify.success('Device attendance data cleared successfully')
  } catch (error) {
    console.error('Error clearing device data:', error)
    notify.error('Failed to clear device data')
  }
}

const resetNewDeviceForm = () => {
  newDevice.value = {
    id: '',
    name: '',
    ip: '',
    port: 4370,
    password: '',
    model: '',
    serialNumber: '',
  }
}

const formatDateTime = (dateString: string) => {
  return new Date(dateString).toLocaleString()
}

// Lifecycle
onMounted(() => {
  fetchDevices()
})
</script>
