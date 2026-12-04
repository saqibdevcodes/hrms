import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import ts from 'typescript'
import { computed, reactive, ref } from 'vue'
import { attendanceDatePresets, getAttendanceDateRange } from '../src/utils/attendanceDateRange'

const require = createRequire(import.meta.url)
const source = readFileSync(new URL('../src/views/hrms/Attendance.vue', import.meta.url), 'utf8')
const script = source.match(/<script setup lang="ts">([\s\S]*?)<\/script>/)![1]

function createView(privileged = false) {
  const mounted: Array<() => Promise<void>> = []
  const calls: string[] = []
  const user = { id: 'user_employee', role: privileged ? 'ADMIN' : 'EMPLOYEE' }
  const store: any = reactive({
    filters: { page: 1, limit: 100, search: 'stale', companyId: '', departmentId: '',
      arrivalStatus: '', startDate: '', endDate: '', allTime: false, employeeId: '', scope: '' },
    attendanceRecords: [], unmarkedList: [], totalRecords: 0, stats: {},
    resetFilters() {
      Object.assign(this.filters, { page: 1, search: '', companyId: '', departmentId: '',
        arrivalStatus: '', startDate: '', endDate: '', allTime: false })
    },
    async fetchAttendanceRecords() { calls.push('marked') },
    async fetchUnmarkedAttendance() { calls.push('unmarked') },
    async fetchZKTecoStats() {},
    connectRealtimeAttendance() {},
  })
  const auth = reactive({ currentUser: user, isAdmin: privileged, isHR: false, isSuperAdmin: false })
  const theme: any = { withPart: () => theme }
  const module = { exports: {} as any }
  const compiled = ts.transpileModule(script + `
    export { isEmployeeAttendance, selectedDatePreset, attendanceScope, setDatePreset,
      applyDatePreset, applyCustomDateRange, resetFilters, unifiedAttendanceRecords,
      visibleAttendanceRecords, totalBackendRecords, totalPages, goToPage, onPageSizeChange, columnDefs };
  `, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  const load = (id: string) => {
    if (id === 'vue') return { computed, reactive, ref, onMounted: (fn: any) => mounted.push(fn), onBeforeUnmount: () => {} }
    if (id === '@/stores/authStore') return { useAuthStore: () => auth }
    if (id === '@/stores/attendanceStore') return { useAttendanceStore: () => store }
    if (id === '@/stores/companyManagement') return {
      useCompanyManagementStore: () => ({ companies: [], fetchCompanies: async () => {} }),
    }
    if (id === '@/utils/attendanceDateRange') return { attendanceDatePresets, getAttendanceDateRange }
    if (id.endsWith('ThemeProvider.vue')) return { useTheme: () => ({ isDarkMode: ref(false) }) }
    if (id === 'ag-grid-community') return { themeAlpine: theme }
    if (id.endsWith('.vue') || id === '@/utils/axios') return {}
    return require(id)
  }
  new Function('require', 'module', 'exports', compiled)(load, module, module.exports)
  return { view: module.exports, store, calls, mount: () => Promise.all(mounted.map((fn) => fn())) }
}

async function main() {
  // Pakistan midnight and calendar boundaries must be independent of the host timezone.
  assert.deepEqual(getAttendanceDateRange('today', new Date('2026-12-02T20:00:00Z')),
    { startDate: '2026-12-03', endDate: '2026-12-03', allTime: false })
  const newYear = new Date('2026-01-01T08:00:00Z')
  assert.equal(getAttendanceDateRange('yesterday', newYear).startDate, '2025-12-31')
  assert.equal(getAttendanceDateRange('last7Days', newYear).startDate, '2025-12-26')
  assert.equal(getAttendanceDateRange('last30Days', newYear).startDate, '2025-12-03')
  assert.deepEqual(getAttendanceDateRange('lastYear', newYear),
    { startDate: '2025-01-01', endDate: '2025-12-31', allTime: false })
  assert.equal(getAttendanceDateRange('thisMonth', new Date('2024-02-15T08:00:00Z')).endDate, '2024-02-29')
  assert.deepEqual(attendanceDatePresets.map((preset) => preset.label),
    ['Today', 'Yesterday', 'Last 7 days', 'Last 30 days', 'This month', 'This year', 'Last year', 'All time'])

  const { view, store, calls, mount } = createView()
  await mount()
  assert.equal(view.selectedDatePreset.value, 'thisMonth')
  assert.equal(store.filters.startDate, getAttendanceDateRange('thisMonth').startDate)
  assert.equal(store.filters.endDate, getAttendanceDateRange('thisMonth').endDate)
  assert.equal(store.filters.scope, 'personal')
  assert.equal(store.filters.search, '')
  assert.equal(view.isEmployeeAttendance.value, true)

  // Auth only has a user UUID: the old comparison to the composite row ID hid this day.
  store.unmarkedList = [{ id: 'user_employee_2026-01-05', userId: 'user_employee', employeeId: 'EMP-1',
    date: '2026-01-05', status: 'UNMARKED', fullName: 'Test Employee' }]
  assert.equal(view.unifiedAttendanceRecords.value.length, 1)
  const missing = view.unifiedAttendanceRecords.value[0]
  assert.equal(missing.id, 'unmarked-user_employee-2026-01-05')
  const actions = view.columnDefs.value.find((column: any) => column.field === 'reason')
  assert.ok(actions.cellRenderer({ data: missing }).includes('Add Reason'))

  store.attendanceRecords = Array.from({ length: 120 }, (_, index) => ({
    id: `record-${index}`, employeeId: 'EMP-1', employee: { id: 'user_employee' },
    date: '2026-01-06', status: 'PRESENT',
  }))
  assert.equal(view.totalBackendRecords.value, 121, 'Missing days count toward the table total')
  assert.equal(view.totalPages.value, 2)
  assert.equal(view.visibleAttendanceRecords.value.length, 100)
  calls.length = 0
  await view.goToPage(2)
  assert.equal(view.visibleAttendanceRecords.value.length, 21)
  assert.deepEqual(calls, [], 'Paging the merged data does not duplicate missing days across server pages')
  store.filters.limit = 200
  await view.onPageSizeChange()
  assert.equal(store.filters.page, 1)
  assert.equal(view.visibleAttendanceRecords.value.length, 121)

  for (const preset of attendanceDatePresets) {
    calls.length = 0
    await view.applyDatePreset(preset.value)
    const expected = getAttendanceDateRange(preset.value)
    assert.equal(store.filters.startDate, expected.startDate)
    assert.equal(store.filters.endDate, expected.endDate)
    assert.equal(store.filters.allTime, expected.allTime)
    assert.deepEqual(calls, ['marked', 'unmarked'], `${preset.label} refreshes both sources`)
  }
  store.filters.startDate = '2026-01-01'
  await view.applyCustomDateRange()
  assert.equal(store.filters.allTime, false)
  assert.equal(view.selectedDatePreset.value, null)
  await view.resetFilters()
  assert.equal(view.selectedDatePreset.value, 'thisMonth')

  const admin = createView(true)
  await admin.mount()
  assert.equal(admin.view.isEmployeeAttendance.value, false)
  assert.equal(admin.store.filters.startDate, '', 'Company view keeps its existing default')
  console.log('Employee attendance view regressions passed: month default, all presets, timezone boundaries, missing-day actions, merged pagination and employee-only controls.')
}

main().catch((error) => { console.error(error); process.exitCode = 1 })
