<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 bg-slate-900/75 backdrop-blur-sm overflow-y-auto animate-fade-in"
      @click.self="emit('close')"
    >
      <div
        class="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh] my-auto"
        @keydown.esc="emit('close')"
      >
        <!-- Modal Header -->
        <div
          class="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-gradient-to-r from-amber-500/10 via-slate-50 to-indigo-50/20 dark:from-amber-950/20 dark:via-slate-900 dark:to-slate-900"
        >
          <div class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-xl bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold shadow-inner border border-amber-500/20"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-base font-bold text-slate-800 dark:text-slate-100">
                  Edit Attendance Record
                </h2>
                <span
                  class="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800 uppercase tracking-wider"
                >
                  Super Admin Only
                </span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Override attendance punches, status, and notes directly in the official log
              </p>
            </div>
          </div>

          <button
            @click="emit('close')"
            class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Close"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Scrollable Modal Body -->
        <div class="p-6 overflow-y-auto space-y-5 text-slate-800 dark:text-slate-200 text-xs">
          <!-- Employee Info Summary Card -->
          <div
            class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-4"
          >
            <div class="flex items-center gap-3">
              <div
                class="w-10 h-10 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow-sm"
              >
                {{ employeeInitials }}
              </div>
              <div>
                <div class="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {{ employeeName }}
                </div>
                <div class="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                  <span class="font-mono bg-slate-200/80 dark:bg-slate-700 px-1.5 py-0.5 rounded text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    {{ employeeId || '—' }}
                  </span>
                  <span>•</span>
                  <span>{{ employeeDepartment || 'General' }}</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <span class="text-xs text-slate-500 dark:text-slate-400">Current Status:</span>
              <span
                class="px-2.5 py-1 text-xs font-bold rounded-lg border"
                :class="statusBadgeClass(currentStatus)"
              >
                {{ formatStatus(currentStatus) }}
              </span>
            </div>
          </div>

          <!-- Notice Alert -->
          <div
            class="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs"
          >
            <svg class="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <div>
              <span class="font-bold">Administrative Override:</span>
              Updating this record will recalculate work duration, punctuality rules, and synchronize the attendance grid for all reports.
            </div>
          </div>

          <!-- Form Grid -->
          <form @submit.prevent="saveAttendance" class="space-y-4">
            <!-- Row 1: Target Date -->
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Attendance Date <span class="text-rose-500">*</span>
              </label>
              <input
                v-model="form.date"
                type="date"
                required
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <!-- Row 2: Punches (Check-In & Check-Out) -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <!-- Check-In Time -->
              <div class="space-y-1.5">
                <div class="flex items-center justify-between">
                  <label class="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Check-In Time
                  </label>
                  <div class="flex items-center gap-1.5">
                    <button
                      type="button"
                      @click="setCheckInNow"
                      class="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                    >
                      Now
                    </button>
                    <span class="text-slate-300 dark:text-slate-600">|</span>
                    <button
                      type="button"
                      @click="clearCheckIn"
                      class="text-[10px] text-rose-500 hover:underline font-semibold"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div class="relative">
                  <input
                    v-model="form.checkInTime"
                    type="time"
                    step="1"
                    class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="HH:mm:ss"
                    @change="onTimeChanged"
                  />
                </div>
                <p class="text-[10px] text-slate-400 dark:text-slate-500">
                  Leave empty if employee did not check in
                </p>
              </div>

              <!-- Check-Out Time -->
              <div class="space-y-1.5">
                <div class="flex items-center justify-between">
                  <label class="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Check-Out Time
                  </label>
                  <div class="flex items-center gap-1.5">
                    <button
                      type="button"
                      @click="setCheckOutNow"
                      class="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                    >
                      Now
                    </button>
                    <span class="text-slate-300 dark:text-slate-600">|</span>
                    <button
                      type="button"
                      @click="clearCheckOut"
                      class="text-[10px] text-rose-500 hover:underline font-semibold"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                <div class="relative">
                  <input
                    v-model="form.checkOutTime"
                    type="time"
                    step="1"
                    class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="HH:mm:ss"
                    @change="onTimeChanged"
                  />
                </div>
                <p class="text-[10px] text-slate-400 dark:text-slate-500">
                  Leave empty if employee has not checked out yet
                </p>
              </div>
            </div>

            <!-- Row 3: Status & Calculated Working Hours -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <!-- Attendance Status -->
              <div>
                <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Attendance Status <span class="text-rose-500">*</span>
                </label>
                <select
                  v-model="form.status"
                  required
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer font-semibold"
                >
                  <option value="PRESENT">✅ PRESENT (Present)</option>
                  <option value="LATE">⏰ LATE (Late Arrival)</option>
                  <option value="HALF_DAY">🌓 HALF_DAY (Half Day)</option>
                  <option value="ABSENT">❌ ABSENT (Absent)</option>
                  <option value="WORK_FROM_HOME">🏠 WORK_FROM_HOME (WFH)</option>
                </select>
              </div>

              <!-- Working Hours -->
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <label class="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Total Working Hours
                  </label>
                  <button
                    type="button"
                    @click="calculateHoursFromTimes"
                    class="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold flex items-center gap-1"
                    title="Calculate hours between Check-In and Check-Out"
                  >
                    <span>⚡ Recompute</span>
                  </button>
                </div>
                <input
                  v-model="form.totalHours"
                  type="number"
                  step="0.01"
                  min="0"
                  max="24"
                  placeholder="Auto-calculated (e.g. 8.5)"
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <!-- Row 4: Reason / Justification -->
            <div class="space-y-1.5">
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">
                Attendance / Late Reason (Add Reason)
              </label>
              <textarea
                v-model="reasonDetails"
                rows="2"
                placeholder="Reason or justification for late arrival or attendance irregularity..."
                class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              ></textarea>
            </div>

            <!-- Row 5: Admin Audit Notes -->
            <details
              :open="!!form.notes"
              class="group rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-2.5"
            >
              <summary class="flex items-center justify-between cursor-pointer list-none text-xs font-bold text-slate-700 dark:text-slate-300 [&::-webkit-details-marker]:hidden">
                <span>Super Admin Audit Remarks / Notes (Optional)</span>
                <span class="text-[10px] text-slate-400 group-open:hidden">Add remarks +</span>
                <span class="text-[10px] text-slate-400 hidden group-open:inline">Hide remarks −</span>
              </summary>
              <div class="pt-2">
                <input
                  v-model="form.notes"
                  type="text"
                  placeholder="Internal audit note (e.g. Adjusted per management approval / biometric device offline)"
                  class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </details>
          </form>
        </div>

        <!-- Modal Footer -->
        <div
          class="flex items-center justify-between px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/90 shrink-0"
        >
          <button
            type="button"
            @click="emit('close')"
            class="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            @click="saveAttendance"
            :disabled="isSaving"
            class="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <svg
              v-if="isSaving"
              class="w-4 h-4 animate-spin text-white"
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
            <span v-if="isSaving">Saving Changes...</span>
            <span v-else>Save Attendance</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAttendanceStore } from '@/stores/attendanceStore'
import zktecoService from '@/services/zktecoService'
import Swal from 'sweetalert2'

const props = defineProps<{
  record: any
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'success'): void
}>()

const attendanceStore = useAttendanceStore()
const isSaving = ref(false)

// Form state
const form = ref({
  id: '',
  employeeId: '',
  date: '',
  checkInTime: '',
  checkOutTime: '',
  status: 'PRESENT' as 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY' | 'WORK_FROM_HOME',
  notes: '',
  reason: '',
  totalHours: '' as string | number,
})

const reasonDetails = ref('')

// Extract values safely
const employeeName = computed(() => {
  return (
    props.record?.employeeName ||
    props.record?.employee?.name ||
    (props.record?.employee
      ? `${props.record.employee.firstName || ''} ${props.record.employee.lastName || ''}`.trim()
      : '') ||
    props.record?.rawUnmarked?.fullName ||
    props.record?.rawUnmarked?.name ||
    'Employee'
  )
})

const employeeId = computed(() => {
  return (
    props.record?.employeeId ||
    props.record?.employee?.employeeId ||
    props.record?.rawUnmarked?.employeeId ||
    ''
  )
})

const employeeDepartment = computed(() => {
  return (
    props.record?.department ||
    props.record?.employee?.department?.name ||
    props.record?.employee?.department ||
    props.record?.rawUnmarked?.department ||
    'General'
  )
})

const employeeInitials = computed(() => {
  const parts = employeeName.value.split(' ').filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return (employeeName.value.slice(0, 2) || 'EM').toUpperCase()
})

const currentStatus = computed(() => {
  return props.record?.status || 'UNMARKED'
})

function formatStatus(status: string | null | undefined): string {
  if (!status) return 'Unmarked'
  const s = String(status).toUpperCase()
  if (s.includes('PRESENT')) return 'Present'
  if (s.includes('LATE')) return 'Late'
  if (s.includes('HALF_DAY')) return 'Half Day'
  if (s.includes('ABSENT')) return 'Absent'
  if (s.includes('WORK_FROM_HOME') || s.includes('WFH')) return 'Work From Home'
  if (s.includes('LEAVE')) return 'On Leave'
  if (s.includes('UNMARKED')) return 'Unmarked'
  return status
}

function statusBadgeClass(status: string): string {
  const s = String(status).toUpperCase()
  if (s.includes('PRESENT')) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
  }
  if (s.includes('LATE')) {
    return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
  }
  if (s.includes('ABSENT') || s.includes('UNMARKED')) {
    return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800'
  }
  return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800'
}

// Helpers for time extraction
function extractTime(val: any): string {
  if (!val) return ''
  const str = String(val).trim()
  if (str === '—' || str === 'N/A' || str.toLowerCase().includes('no check in')) return ''

  if (str.includes('T')) {
    const timePart = str.split('T')[1]
    return timePart.slice(0, 8) // HH:mm:ss
  }

  // Check 12-hour AM/PM format (e.g. "09:30 AM" or "05:15 PM")
  const match12 = str.match(/(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)/i)
  if (match12) {
    let hours = parseInt(match12[1], 10)
    const mins = match12[2]
    const secs = match12[3] || '00'
    const ampm = match12[4].toUpperCase()
    if (ampm === 'PM' && hours < 12) hours += 12
    if (ampm === 'AM' && hours === 12) hours = 0
    return `${String(hours).padStart(2, '0')}:${mins}:${secs}`
  }

  // 24-hour format "09:30:00" or "09:30"
  const match24 = str.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/)
  if (match24) {
    const hh = match24[1].padStart(2, '0')
    const mm = match24[2]
    const ss = match24[3] || '00'
    return `${hh}:${mm}:${ss}`
  }

  return ''
}

function extractDate(val: any): string {
  if (!val) return new Date().toISOString().split('T')[0]
  const str = String(val).trim()
  if (str.includes('T')) return str.split('T')[0]
  const match = str.match(/^\d{4}-\d{2}-\d{2}/)
  if (match) return match[0]
  const parsed = new Date(val)
  if (!isNaN(parsed.getTime())) return parsed.toISOString().split('T')[0]
  return new Date().toISOString().split('T')[0]
}

onMounted(() => {
  const r = props.record || {}
  form.value.id = r.id ? String(r.id) : ''
  form.value.employeeId = employeeId.value

  // Extract date
  form.value.date = extractDate(r.date)

  // Extract times
  form.value.checkInTime = extractTime(r.checkIn)
  form.value.checkOutTime = extractTime(r.checkOut)

  // Status mapping
  const rawStatus = String(r.status || '').toUpperCase()
  if (rawStatus.includes('LATE')) {
    form.value.status = 'LATE'
  } else if (rawStatus.includes('HALF_DAY')) {
    form.value.status = 'HALF_DAY'
  } else if (rawStatus.includes('ABSENT')) {
    form.value.status = 'ABSENT'
  } else if (rawStatus.includes('WORK_FROM_HOME') || rawStatus.includes('WFH')) {
    form.value.status = 'WORK_FROM_HOME'
  } else if (form.value.checkInTime) {
    form.value.status = 'PRESENT'
  } else {
    form.value.status = 'PRESENT'
  }

  // Reason & Notes
  let rawReason = String(r.reason || '').trim()
  if (rawReason.startsWith('[Official Work]')) {
    rawReason = rawReason.replace('[Official Work]', '').trim()
  } else if (rawReason.startsWith('Official Work:')) {
    rawReason = rawReason.replace('Official Work:', '').trim()
  } else if (rawReason.startsWith('[Personal Work]')) {
    rawReason = rawReason.replace('[Personal Work]', '').trim()
  } else if (rawReason.startsWith('Personal Work:')) {
    rawReason = rawReason.replace('Personal Work:', '').trim()
  }
  reasonDetails.value = rawReason
  form.value.reason = rawReason
  form.value.notes = r.notes || ''

  // Total working hours
  if (r.workingHours !== undefined && r.workingHours !== null && r.workingHours !== 'N/A') {
    const parsed = parseFloat(String(r.workingHours))
    if (!isNaN(parsed)) form.value.totalHours = parsed
  }

  // If working hours empty, auto compute from times
  if (!form.value.totalHours) {
    calculateHoursFromTimes()
  }
})

function onTimeChanged() {
  calculateHoursFromTimes()
  // Automatically adjust status if check-in added and status was absent
  if (form.value.checkInTime && form.value.status === 'ABSENT') {
    form.value.status = 'PRESENT'
  }
}

function calculateHoursFromTimes() {
  if (!form.value.checkInTime || !form.value.checkOutTime) {
    return
  }
  try {
    const inParts = form.value.checkInTime.split(':').map(Number)
    const outParts = form.value.checkOutTime.split(':').map(Number)

    const inMinutes = (inParts[0] || 0) * 60 + (inParts[1] || 0)
    let outMinutes = (outParts[0] || 0) * 60 + (outParts[1] || 0)

    if (outMinutes < inMinutes) {
      outMinutes += 24 * 60 // crosses midnight
    }

    const diffMinutes = outMinutes - inMinutes
    const hours = parseFloat((diffMinutes / 60).toFixed(2))
    form.value.totalHours = hours > 0 ? hours : 0
  } catch {
    // ignore
  }
}

function setCheckInNow() {
  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  const ss = String(now.getSeconds()).padStart(2, '0')
  form.value.checkInTime = `${hh}:${mm}:${ss}`
  onTimeChanged()
}

function clearCheckIn() {
  form.value.checkInTime = ''
  form.value.totalHours = ''
}

function setCheckOutNow() {
  const now = new Date()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  const ss = String(now.getSeconds()).padStart(2, '0')
  form.value.checkOutTime = `${hh}:${mm}:${ss}`
  onTimeChanged()
}

function clearCheckOut() {
  form.value.checkOutTime = ''
  form.value.totalHours = ''
}

async function saveAttendance() {
  if (!form.value.employeeId && !form.value.id) {
    Swal.fire({
      icon: 'error',
      title: 'Missing Identification',
      text: 'Cannot identify target employee for this record.',
    })
    return
  }

  isSaving.value = true
  try {
    const finalReason = reasonDetails.value.trim() ? reasonDetails.value.trim() : null

    const payload = {
      id: form.value.id,
      employeeId: form.value.employeeId,
      date: form.value.date,
      checkInTime: form.value.checkInTime || null,
      checkOutTime: form.value.checkOutTime || null,
      status: form.value.status,
      notes: form.value.notes,
      reason: finalReason,
      totalHours: form.value.totalHours !== '' ? Number(form.value.totalHours) : undefined,
    }

    let res: any
    if (typeof (attendanceStore as any)?.superAdminEditAttendance === 'function') {
      res = await (attendanceStore as any).superAdminEditAttendance(payload)
    } else {
      res = await zktecoService.superAdminEditAttendance(payload)
      if (res && res.success) {
        await Promise.allSettled([
          attendanceStore.fetchAttendanceRecords?.(),
          attendanceStore.fetchUnmarkedAttendance?.(),
          attendanceStore.fetchZKTecoStats?.(),
        ])
      }
    }

    if (res && res.success) {
      Swal.fire({
        icon: 'success',
        title: 'Attendance Updated',
        text: res.message || 'The attendance record has been successfully updated by Super Admin.',
        timer: 2000,
        showConfirmButton: false,
      })
      emit('success')
      emit('close')
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: res?.message || 'Failed to update attendance record.',
      })
    }
  } catch (err: any) {
    console.error('Error saving attendance override:', err)
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: err?.response?.data?.message || err?.message || 'An unexpected error occurred.',
    })
  } finally {
    isSaving.value = false
  }
}
</script>
