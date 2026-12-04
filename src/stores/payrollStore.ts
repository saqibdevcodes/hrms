import { defineStore } from 'pinia'
import { ref, reactive, computed } from 'vue'

export interface PayrollStats {
  totalPayroll: number
  processed: number
  pending: number
  avgSalary: number
}

export interface PayrollRecord {
  id: number
  employeeName: string
  employeeId: string
  basicSalary: number
  overtime: number
  deductions: number
  netPay: number
  status: 'Processed' | 'Pending' | 'Failed'
  payPeriod?: string
}

export const usePayrollStore = defineStore('payroll', () => {
  const payrollRecords = ref<PayrollRecord[]>([
    {
      id: 1,
      employeeName: 'John Doe',
      employeeId: 'EMP001',
      basicSalary: 75000,
      overtime: 5000,
      deductions: 8000,
      netPay: 72000,
      status: 'Processed',
      payPeriod: 'January 2024',
    },
    {
      id: 2,
      employeeName: 'Jane Smith',
      employeeId: 'EMP002',
      basicSalary: 68000,
      overtime: 3000,
      deductions: 7200,
      netPay: 63800,
      status: 'Processed',
      payPeriod: 'January 2024',
    },
    {
      id: 3,
      employeeName: 'Emily Johnson',
      employeeId: 'EMP003',
      basicSalary: 82000,
      overtime: 2000,
      deductions: 9500,
      netPay: 74500,
      status: 'Pending',
      payPeriod: 'January 2024',
    },
    {
      id: 4,
      employeeName: 'Michael Brown',
      employeeId: 'EMP004',
      basicSalary: 55000,
      overtime: 4500,
      deductions: 6200,
      netPay: 53300,
      status: 'Processed',
      payPeriod: 'January 2024',
    },
    {
      id: 5,
      employeeName: 'Sarah Wilson',
      employeeId: 'EMP005',
      basicSalary: 72000,
      overtime: 1500,
      deductions: 7800,
      netPay: 65700,
      status: 'Pending',
      payPeriod: 'January 2024',
    },
    {
      id: 6,
      employeeName: 'David Lee',
      employeeId: 'EMP006',
      basicSalary: 90000,
      overtime: 0,
      deductions: 11000,
      netPay: 79000,
      status: 'Processed',
      payPeriod: 'January 2024',
    },
  ])

  const stats = computed<PayrollStats>(() => {
    const processed = payrollRecords.value.filter((r) => r.status === 'Processed').length
    const pending = payrollRecords.value.filter((r) => r.status === 'Pending').length
    const totalPayroll = payrollRecords.value.reduce((sum, r) => sum + r.netPay, 0)
    const avgSalary =
      payrollRecords.value.length > 0 ? Math.round(totalPayroll / payrollRecords.value.length) : 0

    return {
      totalPayroll,
      processed,
      pending,
      avgSalary,
    }
  })

  const getStatusClass = (status: PayrollRecord['status']): string => {
    switch (status) {
      case 'Processed':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300'
      case 'Failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
    }
  }

  const processPayroll = (id: number) => {
    const record = payrollRecords.value.find((r) => r.id === id)
    if (record && record.status === 'Pending') {
      record.status = 'Processed'
    }
  }

  const calculateNetPay = (basicSalary: number, overtime: number, deductions: number): number => {
    return basicSalary + overtime - deductions
  }

  const generatePayroll = (employeeData: Omit<PayrollRecord, 'id' | 'netPay' | 'status'>) => {
    const netPay = calculateNetPay(
      employeeData.basicSalary,
      employeeData.overtime,
      employeeData.deductions,
    )
    const newRecord: PayrollRecord = {
      ...employeeData,
      id: Math.max(...payrollRecords.value.map((r) => r.id)) + 1,
      netPay,
      status: 'Pending',
    }
    payrollRecords.value.push(newRecord)
  }

  const getEmployeePayroll = (employeeId: string) => {
    return payrollRecords.value.filter((r) => r.employeeId === employeeId)
  }

  return {
    payrollRecords,
    stats,
    getStatusClass,
    processPayroll,
    calculateNetPay,
    generatePayroll,
    getEmployeePayroll,
  }
})
