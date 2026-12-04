import { defineStore } from 'pinia'
import * as XLSX from 'xlsx'
import ExcelJS from 'exceljs'
import api from '../utils/axios'
import { isAvailableForCompanies } from '../utils/employeeCompanyScope'
import Swal from 'sweetalert2'
import router from '../router'

const BULK_COMPANIES_HEADER = '*Companies (Comma-separated)'
const BULK_DATE_HEADERS = new Set([
  '*CNIC Expiry (YYYY-MM-DD)',
  '*Date of Birth (YYYY-MM-DD)',
  '*Date of Joining (YYYY-MM-DD)',
  'Date of Exit (YYYY-MM-DD)',
  'Insurance Valid Upto (YYYY-MM-DD)',
])

const BULK_IMPORT_HEADERS = [
  '*First Name',
  '*Last Name',
  '*Father/Husband Name',
  '*CNIC (Format: 12345-1234567-1)',
  '*CNIC Expiry (YYYY-MM-DD)',
  '*Date of Birth (YYYY-MM-DD)',
  '*Gender',
  '*Marital Status',
  '*Blood Group',
  '*Personal Address',
  '*City',
  '*State/Province',
  '*Country',
  '*Email (Login Email)',
  '*Password',
  '*Role',
  '*Position',
  BULK_COMPANIES_HEADER,
  '*Department',
  '*Designation',
  '*Employment Type',
  '*Contract Type',
  '*Shift',
  '*Leave Policy',
  '*User Rank',
  '*Date of Joining (YYYY-MM-DD)',
  'Line Manager (Required if User Rank=EMPLOYEE)',
  'Directors (Comma-separated if User Rank=LINE_MANAGER)',
  'Manager Email',
  'Personal Email',
  'Personal Mobile (+92-321-1234567)',
  'Official Mobile (+92-321-1234567)',
  'Official Email',
  'Phone (+92-321-1234567)',
  'Zip Code',
  'Education Level',
  'Education Institute',
  'Education Grade/GPA',
  'Salary',
  'Currency (default: PKR)',
  'Date of Exit (YYYY-MM-DD)',
  'Emergency Contact Name',
  'Emergency Contact Phone (+92-321-1234567)',
  'Emergency Contact Relation',
  'Emergency Contact Email',
  'Emergency Contact Address',
  'Emergency Contact Alternate Phone (+92-321-1234567)',
  'Has Insurance (Yes/No)',
  'Insurance Card No',
  'Insurance Insured Name',
  'Insurance Employee No',
  'Insurance Valid Upto (YYYY-MM-DD)',
]

type BulkFieldRequirement = 'Required' | 'Conditional' | 'Optional'

interface BulkFieldGuideItem {
  section: string
  field: string
  requirement: BulkFieldRequirement
  description: string
  acceptedFormat: string
  validationRules: string
  example: string
  correction: string
}

const bulkFieldGuideItem = (
  section: string,
  field: string,
  requirement: BulkFieldRequirement,
  description: string,
  acceptedFormat: string,
  validationRules: string,
  example: string,
  correction: string,
): BulkFieldGuideItem => ({
  section,
  field,
  requirement,
  description,
  acceptedFormat,
  validationRules,
  example,
  correction,
})

const BULK_FIELD_GUIDE: BulkFieldGuideItem[] = [
  bulkFieldGuideItem('Personal', '*First Name', 'Required', 'Employee’s given name.', 'Text', 'Must be 2–50 characters.', 'Ayesha', 'Enter at least 2 letters and remove unnecessary symbols.'),
  bulkFieldGuideItem('Personal', '*Last Name', 'Required', 'Employee’s family name.', 'Text', 'Must be 2–50 characters.', 'Khan', 'Enter at least 2 letters and keep it within 50 characters.'),
  bulkFieldGuideItem('Personal', '*Father/Husband Name', 'Required', 'Father’s or husband’s full name.', 'Text', 'Must be 2–100 characters.', 'Muhammad Khan', 'Enter the complete name using at least 2 characters.'),
  bulkFieldGuideItem('Identity', '*CNIC (Format: 12345-1234567-1)', 'Required', 'Pakistan CNIC number.', '12345-1234567-1', 'Must use the exact dashed format and must be unique in both this file and HRMS.', '42101-1234567-1', 'Add both dashes and use a CNIC that is not already assigned to another employee.'),
  bulkFieldGuideItem('Identity', '*CNIC Expiry (YYYY-MM-DD)', 'Required', 'CNIC expiry date.', 'YYYY-MM-DD', 'Must be a real date and cannot be before today.', '2030-12-31', 'Use a valid future date such as 2030-12-31.'),
  bulkFieldGuideItem('Personal', '*Date of Birth (YYYY-MM-DD)', 'Required', 'Employee’s date of birth.', 'YYYY-MM-DD', 'Must be a real date; employee must be at least 18 years old.', '1995-04-21', 'Use the correct date format and confirm the employee is at least 18.'),
  bulkFieldGuideItem('Personal', '*Gender', 'Required', 'Employee’s gender value.', 'MALE or FEMALE', 'Must match one of the listed values.', 'FEMALE', 'Select MALE or FEMALE from the dropdown.'),
  bulkFieldGuideItem('Personal', '*Marital Status', 'Required', 'Current marital status.', 'SINGLE, MARRIED, DIVORCED, WIDOWED, or SEPARATED', 'Must match a listed value.', 'SINGLE', 'Select a value from the dropdown.'),
  bulkFieldGuideItem('Personal', '*Blood Group', 'Required', 'Employee’s blood group.', 'A_POSITIVE, A_NEGATIVE, B_POSITIVE, B_NEGATIVE, O_POSITIVE, O_NEGATIVE, AB_POSITIVE, or AB_NEGATIVE', 'Must match a listed value.', 'O_POSITIVE', 'Select the correct blood group from the dropdown.'),
  bulkFieldGuideItem('Address', '*Personal Address', 'Required', 'Full residential address.', 'Text', 'Must be 5–500 characters.', 'House 12, Street 4, Karachi', 'Enter a meaningful address containing at least 5 characters.'),
  bulkFieldGuideItem('Address', '*City', 'Required', 'Residential city.', 'Text', 'Must be 2–50 characters.', 'Karachi', 'Enter the city name using 2–50 characters.'),
  bulkFieldGuideItem('Address', '*State/Province', 'Required', 'Residential state or province.', 'Text', 'Must be 2–50 characters.', 'Sindh', 'Enter the complete state or province name.'),
  bulkFieldGuideItem('Address', '*Country', 'Required', 'Country of residence.', 'Text', 'Must be 2–50 characters.', 'Pakistan', 'Enter a valid country name.'),
  bulkFieldGuideItem('Account', '*Email (Login Email)', 'Required', 'Login email used for HRMS access.', 'name@example.com', 'Must be a valid email and unique in both this file and HRMS. Comparison is case-insensitive.', 'ayesha.khan@company.com', 'Correct the email format or use an email that is not already registered.'),
  bulkFieldGuideItem('Account', '*Password', 'Required', 'Initial HRMS login password.', 'Text', 'Must contain at least 6 characters.', 'Welcome@123', 'Enter a password containing 6 or more characters.'),
  bulkFieldGuideItem('Account', '*Role', 'Required', 'System permission role.', 'EMPLOYEE, MANAGER, HR, or ADMIN', 'Must match a listed value.', 'EMPLOYEE', 'Select the appropriate role from the dropdown.'),
  bulkFieldGuideItem('Employment', '*Position', 'Required', 'Position or job title shown on the employee profile.', 'Text', 'Must be 2–100 characters.', 'Software Engineer', 'Enter a meaningful position using 2–100 characters.'),
  bulkFieldGuideItem('Company', BULK_COMPANIES_HEADER, 'Required', 'One or more active companies for this employee.', 'Select one company from the dropdown; for multiple companies, use exact names separated by commas', 'Every company must exist and be active. Department, employment type, contract type, shift, and leave policy must be assigned to at least one selected company.', 'Iris Communications', 'Select the company from the dropdown. If multiple companies are needed, keep the selected name and add exact company names separated by commas.'),
  bulkFieldGuideItem('Employment', '*Department', 'Required', 'Employee’s department.', 'Exact system department name', 'Must exist and be assigned to at least one selected company.', 'Engineering', 'Select a department available to at least one selected company.'),
  bulkFieldGuideItem('Employment', '*Designation', 'Required', 'Employee’s official designation.', 'Exact system designation title', 'Must exist and belong to the selected department.', 'Senior Software Engineer', 'Select a designation that belongs to the chosen department.'),
  bulkFieldGuideItem('Employment', '*Employment Type', 'Required', 'Working arrangement or employment category.', 'Exact system employment type name', 'Must exist and be assigned to at least one selected company.', 'Full Time', 'Select an employment type available to at least one selected company.'),
  bulkFieldGuideItem('Employment', '*Contract Type', 'Required', 'Employee’s contract category.', 'Exact system contract type name', 'Must exist and be assigned to at least one selected company.', 'Permanent', 'Select a contract type available to at least one selected company.'),
  bulkFieldGuideItem('Employment', '*Shift', 'Required', 'Assigned working shift.', 'Exact system shift name', 'Must exist and be assigned to at least one selected company.', 'Day Shift', 'Select a shift available to at least one selected company.'),
  bulkFieldGuideItem('Employment', '*Leave Policy', 'Required', 'Leave entitlement policy.', 'Exact system leave policy name', 'Must exist and be assigned to at least one selected company.', 'Standard Leave Policy', 'Select a leave policy available to at least one selected company.'),
  bulkFieldGuideItem('Reporting', '*User Rank', 'Required', 'Employee’s reporting hierarchy rank.', 'DIRECTOR, LINE_MANAGER, or EMPLOYEE', 'DIRECTOR needs no supervisor. LINE_MANAGER requires at least one director. EMPLOYEE requires one line manager.', 'EMPLOYEE', 'Select the correct rank and complete the matching supervisor field.'),
  bulkFieldGuideItem('Employment', '*Date of Joining (YYYY-MM-DD)', 'Required', 'Employment start date.', 'YYYY-MM-DD', 'Must be a real date.', '2026-08-01', 'Use a real date in YYYY-MM-DD format.'),
  bulkFieldGuideItem('Reporting', 'Line Manager (Required if User Rank=EMPLOYEE)', 'Conditional', 'Line manager for an EMPLOYEE rank.', 'Exact login email preferred; full name accepted only if unique', 'Required for EMPLOYEE rank. The referenced employee must have LINE_MANAGER rank and may appear earlier or later in the same file.', 'manager@company.com', 'Use the line manager’s exact login email. Confirm that person has LINE_MANAGER rank.'),
  bulkFieldGuideItem('Reporting', 'Directors (Comma-separated if User Rank=LINE_MANAGER)', 'Conditional', 'One or more directors supervising a line manager.', 'Exact login emails separated by commas', 'Required for LINE_MANAGER rank. Every referenced employee must have DIRECTOR rank and may be included in the same file.', 'director@company.com', 'Use exact director login emails and separate multiple directors with commas.'),
  bulkFieldGuideItem('Reporting', 'Manager Email', 'Optional', 'Legacy manager email field when a reporting-rank field is not applicable.', 'Valid email address', 'If provided, it must be a valid email.', 'manager@company.com', 'Correct the email format or leave it blank when the rank-based supervisor field is used.'),
  bulkFieldGuideItem('Contact', 'Personal Email', 'Optional', 'Employee’s personal email.', 'name@example.com', 'If provided, it must be a valid email.', 'ayesha.personal@gmail.com', 'Enter a complete email address or leave the field blank.'),
  bulkFieldGuideItem('Contact', 'Personal Mobile (+92-321-1234567)', 'Optional', 'Employee’s personal mobile number.', '+92-321-1234567', 'If provided, it must match the exact Pakistan mobile format.', '+92-321-1234567', 'Include +92 and both dashes exactly as shown.'),
  bulkFieldGuideItem('Contact', 'Official Mobile (+92-321-1234567)', 'Optional', 'Company-issued mobile number.', '+92-321-1234567', 'If provided, it must match the exact Pakistan mobile format.', '+92-300-7654321', 'Include +92 and both dashes exactly as shown.'),
  bulkFieldGuideItem('Contact', 'Official Email', 'Optional', 'Additional official email address.', 'name@example.com', 'If provided, it must be a valid email.', 'a.khan@company.com', 'Enter a complete email address or leave it blank.'),
  bulkFieldGuideItem('Contact', 'Phone (+92-321-1234567)', 'Optional', 'Alternative phone number.', '+92-321-1234567', 'If provided, it must match the exact Pakistan mobile format.', '+92-333-1111111', 'Include +92 and both dashes exactly as shown.'),
  bulkFieldGuideItem('Address', 'Zip Code', 'Optional', 'Postal or ZIP code.', 'Text or digits', 'If provided, it must be 3–10 characters.', '75500', 'Enter 3–10 characters and retain leading zeroes when applicable.'),
  bulkFieldGuideItem('Education', 'Education Level', 'Optional', 'Highest completed education level.', 'PRIMARY, SECONDARY, HIGHER_SECONDARY, BACHELORS, MASTERS, PHD, DIPLOMA, CERTIFICATE, or PROFESSIONAL', 'If provided, it must match a listed value.', 'BACHELORS', 'Select an education level from the dropdown.'),
  bulkFieldGuideItem('Education', 'Education Institute', 'Optional', 'School, college, university, or institute name.', 'Text', 'If provided, it must be 2–200 characters.', 'University of Karachi', 'Enter the institute’s complete name or leave it blank.'),
  bulkFieldGuideItem('Education', 'Education Grade/GPA', 'Optional', 'Final grade, percentage, or GPA.', 'Text', 'If provided, it must be 1–20 characters.', '3.5 CGPA', 'Shorten the grade value to 20 characters or fewer.'),
  bulkFieldGuideItem('Compensation', 'Salary', 'Optional', 'Employee’s salary amount.', 'Number greater than or equal to 0', 'Must be numeric and cannot be negative.', '50000', 'Remove currency symbols and commas; enter numbers only.'),
  bulkFieldGuideItem('Compensation', 'Currency (default: PKR)', 'Optional', 'Currency used for salary.', 'PKR, USD, EUR, or GBP', 'If blank, PKR is used. Otherwise it must match a listed value.', 'PKR', 'Select a supported currency from the dropdown.'),
  bulkFieldGuideItem('Employment', 'Date of Exit (YYYY-MM-DD)', 'Optional', 'Employment end date when already known.', 'YYYY-MM-DD', 'Must be a real date and cannot be before Date of Joining.', '2027-12-31', 'Use YYYY-MM-DD and ensure it is on or after the joining date.'),
  bulkFieldGuideItem('Emergency Contact', 'Emergency Contact Name', 'Optional', 'Name of the person to contact in an emergency.', 'Text', 'If provided, it must be 2–100 characters and Emergency Contact Phone also becomes required.', 'Sara Khan', 'Enter a complete name and provide the matching emergency phone.'),
  bulkFieldGuideItem('Emergency Contact', 'Emergency Contact Phone (+92-321-1234567)', 'Optional', 'Primary emergency contact phone.', '+92-321-1234567', 'Must use the exact phone format. If provided, Emergency Contact Name also becomes required.', '+92-321-9999999', 'Use the shown phone format and provide the contact name.'),
  bulkFieldGuideItem('Emergency Contact', 'Emergency Contact Relation', 'Optional', 'Relationship to the employee.', 'Text', 'If provided, it must be 2–50 characters.', 'Mother', 'Enter a short relationship such as Mother, Spouse, or Brother.'),
  bulkFieldGuideItem('Emergency Contact', 'Emergency Contact Email', 'Optional', 'Emergency contact’s email.', 'name@example.com', 'If provided, it must be a valid email.', 'sara.khan@example.com', 'Enter a complete email address or leave it blank.'),
  bulkFieldGuideItem('Emergency Contact', 'Emergency Contact Address', 'Optional', 'Emergency contact’s address.', 'Text', 'If provided, it must be 5–500 characters.', 'House 8, Lahore', 'Enter a meaningful address containing at least 5 characters.'),
  bulkFieldGuideItem('Emergency Contact', 'Emergency Contact Alternate Phone (+92-321-1234567)', 'Optional', 'Backup emergency phone number.', '+92-321-1234567', 'If provided, it must match the exact Pakistan mobile format.', '+92-300-8888888', 'Include +92 and both dashes exactly as shown.'),
  bulkFieldGuideItem('Insurance', 'Has Insurance (Yes/No)', 'Optional', 'Whether the employee has company insurance.', 'Yes or No', 'If Yes, card number, insured name, employee number, and valid-until date are required.', 'Yes', 'Select Yes or No from the dropdown.'),
  bulkFieldGuideItem('Insurance', 'Insurance Card No', 'Conditional', 'Insurance card or policy number.', 'Text', 'Required when Has Insurance is Yes.', 'INS-12345', 'Enter the card number or change Has Insurance to No.'),
  bulkFieldGuideItem('Insurance', 'Insurance Insured Name', 'Conditional', 'Name printed on the insurance record.', 'Text', 'Required when Has Insurance is Yes.', 'Ayesha Khan', 'Enter the insured person’s name or change Has Insurance to No.'),
  bulkFieldGuideItem('Insurance', 'Insurance Employee No', 'Conditional', 'Employee number used by the insurer.', 'Text', 'Required when Has Insurance is Yes.', 'EMP-001', 'Enter the insurer’s employee number or change Has Insurance to No.'),
  bulkFieldGuideItem('Insurance', 'Insurance Valid Upto (YYYY-MM-DD)', 'Conditional', 'Insurance coverage expiry date.', 'YYYY-MM-DD', 'Required when Has Insurance is Yes; must be a real date and cannot be before today.', '2027-12-31', 'Enter a valid current/future date or change Has Insurance to No.'),
]

const normalizeBulkValue = (value: unknown): string => String(value ?? '').trim()
const normalizeBulkKey = (value: unknown): string => normalizeBulkValue(value).toLocaleLowerCase()
const limitExcelValidationText = (value: string, maxLength: number): string =>
  value.length <= maxLength ? value : `${value.slice(0, maxLength - 1).trimEnd()}…`
const splitBulkList = (value: unknown): string[] =>
  Array.from(
    new Set(
      normalizeBulkValue(value)
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  )

const findBulkOption = (items: any[], value: unknown, fields: string[] = ['name', 'title']) => {
  const search = normalizeBulkKey(value)
  return items.find((item) => fields.some((field) => normalizeBulkKey(item?.[field]) === search))
}

const getBulkEmployeeMatch = (employees: any[], searchTerm: unknown) => {
  const search = normalizeBulkKey(searchTerm)
  return employees.filter((employee) => {
    const fullName = normalizeBulkKey(`${employee.firstName || ''} ${employee.lastName || ''}`)
    return fullName === search || normalizeBulkKey(employee.email) === search
  })
}

const makeBulkValidationMessageReadable = (rawMessage: unknown): string => {
  const message = normalizeBulkValue(rawMessage).replace(/^['"]|['"]$/g, '')
  const unavailableId = message.match(
    /^Invalid (department|designation|contract type|shift|leave policy|employment type|company) ID$/i,
  )
  if (unavailableId) {
    const label = unavailableId[1].replace(/\b\w/g, (letter) => letter.toUpperCase())
    return `${label} is no longer available. Download a fresh template and select an option from Reference Data.`
  }
  if (/invalid supervisor id|supervisor ids must be an array/i.test(message)) {
    return 'The reporting manager could not be matched. Use the exact manager email shown in Reference Data.'
  }
  if (/invalid (role|gender|marital status|blood group|education level|user rank|currency)/i.test(message)) {
    return `${message.replace(/^Invalid/i, '').trim()} has an unsupported value. Select an allowed value from the Field Guide.`
  }
  return message || 'This row contains a value that could not be validated.'
}

const getHumanReadableBulkError = (error: any): string => {
  const validationMessages = (error?.response?.data?.errors || [])
    .map((validationError: any) =>
      makeBulkValidationMessageReadable(validationError?.message || validationError?.msg),
    )
    .filter(Boolean)
  if (validationMessages.length > 0) return Array.from(new Set(validationMessages)).join('; ')

  const status = Number(error?.response?.status || 0)
  const apiMessage = normalizeBulkValue(error?.response?.data?.message)
  const apiDetail = normalizeBulkValue(error?.response?.data?.error)
  const localMessage = normalizeBulkValue(error?.message)
  const combined = `${apiMessage} ${apiDetail} ${localMessage}`.toLowerCase()

  if (!error?.response && (error?.code === 'ERR_NETWORK' || combined.includes('network error'))) {
    return 'HRMS could not be reached. Check your internet connection and try again.'
  }
  if (status === 401) return 'Your session has expired. Sign in again, then retry the upload.'
  if (status === 403) return 'You do not have permission to import employees.'
  if (status === 413) return 'The selected Excel file is too large. Remove unused rows and try again.'
  if (combined.includes('email or cnic already exists'))
    return 'This email or CNIC is already assigned to another HRMS user. Use unique values.'
  if (combined.includes('already exists') || combined.includes('duplicate value'))
    return apiMessage || 'A value in this row is already used by another employee.'
  if (combined.includes('not assigned to any selected company'))
    return `${apiMessage || apiDetail}. Choose a value that is available to at least one company listed in this row.`
  if (combined.includes('invalid or inactive'))
    return 'One or more selected companies are inactive or no longer available. Use an active company from Reference Data.'
  if (combined.includes('invalid reference') || combined.includes('selected options are invalid'))
    return 'One or more employment selections are no longer available. Download a fresh template and choose values from Reference Data.'
  if (combined.includes('failed to fetch form data') || combined.includes('reference data'))
    return 'Employee reference data could not be loaded. Refresh the page and try again.'
  if (status >= 500)
    return 'HRMS could not complete this request. Review the file against the Field Guide and try again. If the values are correct, contact your HRMS administrator.'

  const candidateMessage = apiMessage || localMessage
  const looksTechnical =
    /prisma|invalid invocation|p\d{4}|request failed with status|database error|failed to create employee|unknown error|argument `|stack trace/i.test(
      `${candidateMessage} ${apiDetail}`,
    )
  if (candidateMessage && !looksTechnical) return candidateMessage

  return 'HRMS could not complete this row. Review it against the Field Guide and try again. If every value is correct, contact your HRMS administrator.'
}

export interface Employee {
  id: string
  employeeId: string
  firstName: string
  lastName: string
  email: string
  position: string
  department: string
  status: string
  profilePicture?: string | null
  user?: {
    role: string
    designation?: {
      title: string
    }
  }
  departmentEntity?: {
    name: string
  }
  companyMemberships?: Array<{
    companyId: string
    company: {
      id: string
      name: string
      isDefault: boolean
      isActive: boolean
    }
  }>
}

export const useEmployeeStore = defineStore('employee', {
  state: () => ({
    employees: [] as Employee[],
    isLoading: false,
    isSubmitting: false,
    showModal: false,
    modalMode: 'add' as 'add' | 'edit' | 'view',
    formData: {
      name: '',
    },
    pagination: true,
    paginationPageSize: 10,
    paginationPageSizeSelector: [10, 20, 50, 100],
    selectedEmployees: [] as string[],
    selectedDepartment: '' as string,
    selectedStatus: '' as string,
    isExporting: false,
    totalRecords: 0,
    filters: {
      page: 1,
      limit: 10,
      search: '',
    },
    // Bulk import state
    bulkImportData: [] as any[],
    bulkImportErrors: {} as Record<number, string[]>,
    showBulkImportPreview: false,
    isBulkImporting: false,
    bulkImportProgress: {
      total: 0,
      current: 0,
      success: 0,
      failed: 0,
    },
  }),

  getters: {
    selectAll: (state) => {
      return (
        state.employees.length > 0 &&
        state.employees.every((emp) => state.selectedEmployees.includes(emp.id))
      )
    },
  },

  actions: {
    toggleSelection(employeeId: string, checked: boolean) {
      if (checked) {
        if (!this.selectedEmployees.includes(employeeId)) {
          this.selectedEmployees.push(employeeId)
        }
      } else {
        this.selectedEmployees = this.selectedEmployees.filter((id) => id !== employeeId)
      }
    },

    toggleSelectAll() {
      if (this.selectAll) {
        // Deselect all
        this.selectedEmployees = []
      } else {
        // Select all current employees
        this.selectedEmployees = this.employees.map((emp) => emp.id)
      }
    },

    async fetchEmployees(params?: { search?: string; page?: number; limit?: number }) {
      this.isLoading = true

      try {
        if (params?.search !== undefined) this.filters.search = params.search
        if (params?.page !== undefined) this.filters.page = params.page
        if (params?.limit !== undefined) this.filters.limit = params.limit

        const page = this.filters.page || 1
        const limit = this.filters.limit || 10
        const searchVal = (this.filters.search || '').trim()

        const queryParams = new URLSearchParams()
        queryParams.append('page', String(page))
        queryParams.append('limit', String(limit))
        if (searchVal) {
          queryParams.append('search', searchVal)
        }

        const response = await api.get(`/employees?${queryParams.toString()}`)
        if (response.data.success) {
          this.employees = response.data.data.employees || []
          this.totalRecords = response.data.data.pagination?.total ?? this.employees.length
        }
      } catch (err: any) {
        console.error('Error fetching employees:', err)
      } finally {
        this.isLoading = false
      }
    },
    async handleExportSelected() {
      if (this.selectedEmployees.length === 0) return
      this.isExporting = true
      try {
        //  confirmation sweet alert
        Swal.fire({
          title: 'Are you sure you want to export selected employees?',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, export it!',
          confirmButtonColor: '#3085d6',
          cancelButtonText: 'Cancel',
          cancelButtonColor: '#d33',
        }).then(async (result: any) => {
          if (result.isConfirmed) {
            Swal.fire({
              title: 'Exporting employees...',
              text: 'Please wait while the file is being generated',
              allowOutsideClick: false,
              allowEscapeKey: false,
              didOpen: () => {
                Swal.showLoading()
              },
            })
            try {
              await this.exportSelectedEmployees(this.selectedEmployees, this.employees)
              Swal.fire({
                title: 'Employees exported successfully!',
                icon: 'success',
                timer: 1200,
                showConfirmButton: false,
              })
            } catch (error) {
              console.error('Export failed:', error)
              Swal.fire({
                title: 'Export failed',
                text: 'Something went wrong while exporting employees.',
                icon: 'error',
              })
            }
          } else {
            Swal.fire({
              title: 'Export cancelled',
              icon: 'info',
              timer: 1200,
              showConfirmButton: false,
            })
          }
        })
      } catch (err) {
        console.error('Export failed:', err)
        alert('Failed to export selected employees.')
      } finally {
        this.isExporting = false
      }
    },

    async handleExportAll() {
      this.isExporting = true
      try {

        if (this.selectedDepartment || this.selectedStatus) {
          this.exportFilteredEmployees(this.employees)
        } else {
          Swal.fire({
            title: 'Are you sure you want to export all employees?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, export it!',
            confirmButtonColor: '#3085d6',
            cancelButtonText: 'Cancel',
            cancelButtonColor: '#d33',
          }).then(async (result: any) => {
            if (result.isConfirmed) {
              Swal.fire({
                title: 'Exporting employees...',
                text: 'Please wait while the file is being generated',
                allowOutsideClick: false,
                allowEscapeKey: false,
                didOpen: () => {
                  Swal.showLoading()
                },
              })

              try {
                await this.exportAllEmployees()

                Swal.fire({
                  title: 'Employees exported successfully!',
                  icon: 'success',
                  timer: 1200,
                  showConfirmButton: false,
                })
              } catch (error) {
                Swal.fire({
                  title: 'Export failed',
                  text: 'Something went wrong while exporting employees.',
                  icon: 'error',
                })
              }
            }
          })
        }
      } catch (err) {
        console.error('Export failed:', err)
        alert('Failed to export employees. Please try again.')
      } finally {
        this.isExporting = false
      }
    },
    // Get the full URL for profile picture
    getProfilePictureUrl(profilePicture: string): string {
      if (!profilePicture) return ''
      // If it's already a full URL (e.g., Cloudinary), return as-is
      if (profilePicture.startsWith('http://') || profilePicture.startsWith('https://')) {
        return profilePicture
      }
      // Otherwise, prepend the API base URL for local uploads
      const baseUrl = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost:3000'
      return `${baseUrl}${profilePicture}`
    },

    // navigateToAddEmployee() {
    //   router.push('/employees/add')
    // },

    viewEmployee(employeeId: string) {
      router.push(`/employees/${employeeId}`)
    },

    editEmployee(employeeId: string) {
      router.push(`/employees/${employeeId}/edit`)
    },

    async toggleEmployeeStatus(employeeId: string, currentStatus: string, firstName: string, lastName: string) {
      const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'

      Swal.fire({
        title: `Change ${firstName} ${lastName}'s status to ${newStatus}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, change it!',
        confirmButtonColor: '#3085d6',
        cancelButtonText: 'Cancel',
        cancelButtonColor: '#d33',
      }).then(async (result: any) => {
        if (result.isConfirmed) {
          Swal.fire({
            title: 'Updating status...',
            icon: 'info',
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
              Swal.showLoading()
            },
          })

          try {
            const response = await api.patch(`/employees/${employeeId}/toggle`)
            if (response.data.success) {
              Swal.fire({
                title: response.data.message,
                icon: 'success',
                timer: 1200,
                showConfirmButton: false,
              })
              await this.fetchEmployees() // Refresh the list
            }
          } catch (err: any) {
            console.error('Error toggling employee status:', err)
            Swal.fire({
              title: 'Error!',
              text: err.response?.data?.message || 'Failed to update employee status',
              icon: 'error',
            })
          }
        }
      })
    },

    async deleteEmployee(employeeId: string, firstName: string, lastName: string) {
      //sweet alert confirmation
      Swal.fire({
        title: `Are you sure you want to delete ${firstName} ${lastName} ?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        confirmButtonColor: '#d33',
        cancelButtonText: 'Cancel',
        cancelButtonColor: '#3085d6',
      }).then(async (result: any) => {
        if (result.isConfirmed) {
          try {
            await api.delete(`/employees/${employeeId}`)
            await this.fetchEmployees() // Refresh the list
          } catch (err: any) {
            console.error('Error deleting employee:', err)
            alert(err.response?.data?.message || 'Failed to delete employee')
          }
        }
      })
    },
    // Helper to format date for filename
    getFormattedDate() {
      const now = new Date()
      return now.toISOString().split('T')[0]
    },

    // Generic function to export JSON to Excel
    exportToExcel(data: any[], fileName: string) {
      if (!data || data.length === 0) {
        console.warn('No data to export')
        return
      }

      // Create worksheet
      const ws = XLSX.utils.json_to_sheet(data)

      // Create workbook
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Employees')

      // Generate Excel file
      // Check if filename already has extension
      const fullFileName = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`
      XLSX.writeFile(wb, fullFileName)
    },

    // Format employee data for export (flatten objects, format dates, etc.)
    formatEmployeeForExport(employee: any) {
      // Helper to format date
      const formatDate = (dateString: string | null | undefined) => {
        if (!dateString) return 'N/A'
        return new Date(dateString).toLocaleDateString()
      }

      return {
        'Employee ID': employee.employeeId || 'N/A',
        'First Name': employee.firstName || 'N/A',
        'Last Name': employee.lastName || 'N/A',
        'Father/Husband Name': employee.fatherHusbandName || 'N/A',
        Email: employee.email || 'N/A',
        'Official Email': employee.officialEmail || 'N/A',
        'Personal Email': employee.personalEmail || 'N/A',
        CNIC: employee.cnic || 'N/A',
        'CNIC Expiry': formatDate(employee.cnicExpiry),
        'Date of Birth': formatDate(employee.dateOfBirth),
        Gender: employee.gender || 'N/A',
        'Marital Status': employee.maritalStatus || 'N/A',
        'Blood Group': employee.bloodGroup || 'N/A',

        // Employment Details
        Department: employee.department || employee.departmentEntity?.name || 'N/A',
        Designation: employee.designation?.title || employee.user?.designation?.title || 'N/A',
        Position: employee.position || 'N/A',
        Role: employee.role || employee.user?.role || 'N/A',
        'User Rank': employee.userRank || 'N/A',
        Status: employee.status || 'N/A',
        'Date of Joining': formatDate(employee.dateOfJoining),
        'Date of Exit': formatDate(employee.dateOfExit),
        Manager: employee.manager || 'N/A',
        Salary: employee.salary || 'N/A',
        Currency: employee.currency || 'PKR',
        'Employment Type': employee.employmentType?.name || employee.employmentTypeId || 'N/A',
        'Contract Type': employee.contractType?.name || employee.contractTypeId || 'N/A',
        Shift: employee.shift?.name || employee.shiftId || 'N/A',
        'Leave Policy': employee.leavePolicy?.name || employee.leaveId || 'N/A',

        // Contact Info
        'Personal Mobile': employee.personalMobile || 'N/A',
        'Official Mobile': employee.officialMobile || 'N/A',
        Phone: employee.phone || 'N/A',
        Address: employee.address || 'N/A',
        'Personal Address': employee.personalAddress || 'N/A',
        City: employee.city || 'N/A',
        State: employee.state || 'N/A',
        'Zip Code': employee.zipCode || 'N/A',
        Country: employee.country || 'N/A',

        // Education
        'Education Level': employee.education || 'N/A',
        Institute: employee.educationInstitute || 'N/A',
        'Grade/GPA': employee.educationGrade || 'N/A',

        // Emergency Contact
        'Emergency Contact Name': employee.emergencyDetail?.contactName || 'N/A',
        'Emergency Contact Phone': employee.emergencyDetail?.contactPhone || 'N/A',
        'Emergency Contact Relation': employee.emergencyDetail?.relationship || 'N/A',
        'Emergency Contact Address': employee.emergencyDetail?.contactAddress || 'N/A',

        // Insurance
        'Has Insurance': employee.hasInsurance ? 'Yes' : 'No',
        'Insurance Card No': employee.insuranceCardNo || 'N/A',
        'Insured Name': employee.insuranceInsuredName || 'N/A',
        'Insurance Valid Upto': formatDate(employee.insuranceValidUpto),
        'Insurance Employee No': employee.insuranceEmployeeNo || 'N/A',

        // System Info
        'Last Login': formatDate(employee.lastLogin),
        'Created At': formatDate(employee.createdAt),
        'Updated At': formatDate(employee.updatedAt),
      }
    },

    // Export a single employee
    exportSingleEmployee(employee: any) {
      const formattedData = [this.formatEmployeeForExport(employee)]
      const fileName = `${employee.firstName}_${employee.lastName}_${this.getFormattedDate()}`
      console.log('fileName', fileName)
      this.exportToExcel(formattedData, fileName)
    },

    // Export selected employees
    exportSelectedEmployees(selectedIds: string[], allEmployees: any[]) {
      if (!selectedIds.length) return

      // Filter employees based on selected IDs
      const selectedData = allEmployees.filter((emp: any) => selectedIds.includes(emp.id))

      // If only one employee is selected, use single export naming convention
      if (selectedData.length === 1) {
        this.exportSingleEmployee(selectedData[0])
        return
      }

      const formattedData = selectedData.map((emp: any) => this.formatEmployeeForExport(emp))
      this.exportToExcel(formattedData, `Selected_Employees_${this.getFormattedDate()}`)
    },

    // Export all employees (fetches from backend first to ensure we have all data)
    async exportAllEmployees() {
      try {
        // Fetch all employees with a large limit to bypass pagination
        // The backend default is 100, we'll request a higher number
        const response = await api.get('/employees', {
          params: {
            limit: 10000,
            page: 1,
          },
        })

        if (response.data.success && response.data.data.employees) {
          const employees = response.data.data.employees
          const formattedData = employees.map((emp: any) => this.formatEmployeeForExport(emp))
          this.exportToExcel(formattedData, `All_Employees_${this.getFormattedDate()}`)
          return true
        }
        return false
      } catch (error) {
        console.error('Failed to export all employees:', error)
        throw error
      }
    },

    // Export currently visible/filtered list (passed from component)
    exportFilteredEmployees(employees: any[]) {
      const formattedData = employees.map((emp: any) => this.formatEmployeeForExport(emp))
      this.exportToExcel(formattedData, `Filtered_Employees_${this.getFormattedDate()}`)
    },

    // Download bulk import template using ExcelJS with proper dropdown support
    async downloadBulkImportTemplate() {
      try {
        // Fetch form data for reference sheet
        const response = await api.get('/employees/form-data')
        if (!response.data.success) {
          throw new Error('Failed to fetch employee reference data')
        }

        const formData = response.data.data

        // Create a new workbook
        const workbook = new ExcelJS.Workbook()

        // Sheet 1: Template for data entry
        const templateSheet = workbook.addWorksheet('Employee Data Entry')

        const templateHeaders = BULK_IMPORT_HEADERS
        const guideByField = new Map(BULK_FIELD_GUIDE.map((item) => [item.field, item]))
        const undocumentedFields = templateHeaders.filter((header) => !guideByField.has(header))
        if (undocumentedFields.length > 0 || guideByField.size !== templateHeaders.length) {
          throw new Error('The bulk import field guide is incomplete. Please contact support.')
        }

        // Add header row
        templateSheet.addRow(templateHeaders)

        // Set column widths
        templateSheet.columns = templateHeaders.map(() => ({ width: 25 }))
        templateSheet.views = [{ state: 'frozen', xSplit: 2, ySplit: 1, showGridLines: false }]
        templateSheet.properties.tabColor = { argb: 'FFC2410C' }

        const headerRow = templateSheet.getRow(1)
        headerRow.height = 42
        templateHeaders.forEach((header, index) => {
          const guide = guideByField.get(header)!
          const column = templateSheet.getColumn(index + 1)
          const headerCell = headerRow.getCell(index + 1)
          const isRequired = guide.requirement === 'Required'
          const isConditional = guide.requirement === 'Conditional'

          column.style = {
            ...column.style,
            ...(isRequired || isConditional
              ? {
                  fill: {
                    type: 'pattern' as const,
                    pattern: 'solid' as const,
                    fgColor: { argb: isRequired ? 'FFFFF4CC' : 'FFFFF7E6' },
                  },
                }
              : {}),
            alignment: { vertical: 'top' },
          }
          headerCell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 }
          headerCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: {
              argb: isRequired ? 'FFC2410C' : isConditional ? 'FFD97706' : 'FF1D4ED8',
            },
          }
          headerCell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
          headerCell.border = {
            bottom: { style: 'medium', color: { argb: 'FFFFFFFF' } },
            right: { style: 'thin', color: { argb: 'FFD1D5DB' } },
          }
          headerCell.note = `${guide.requirement}: ${guide.validationRules}\nHow to fix: ${guide.correction}`
        })

        BULK_DATE_HEADERS.forEach((dateHeader) => {
          const columnIndex = templateHeaders.indexOf(dateHeader)
          if (columnIndex >= 0) templateSheet.getColumn(columnIndex + 1).numFmt = '@'
        })

        const defaultCompany =
          formData.companies.find((company: any) => company.isDefault) || formData.companies[0]
        const assignedToDefaultCompany = (item: any) =>
          !defaultCompany ||
          item.companyAssignments?.some(
            (assignment: any) => assignment.companyId === defaultCompany.id,
          )
        const exampleDepartment = formData.departments.find(assignedToDefaultCompany)
        const exampleDesignation = formData.designations.find(
          (designation: any) =>
            !exampleDepartment || designation.department === exampleDepartment.name,
        )

        // Add an example row using values that exist in the current system.
        const futureExampleYear = new Date().getFullYear() + 2
        const exampleRow = [
          'John',
          'Doe',
          'Robert Doe',
          '12345-1234567-1',
          `${futureExampleYear}-12-31`,
          '1990-01-15',
          'MALE',
          'SINGLE',
          'A_POSITIVE',
          '123 Main Street, Apartment 4B',
          'Karachi',
          'Sindh',
          'Pakistan',
          'john.doe@company.com',
          'SecurePass123',
          'EMPLOYEE',
          'Software Engineer',
          defaultCompany?.name || '',
          exampleDepartment?.name || '',
          exampleDesignation?.title || '',
          formData.employmentTypes.find(assignedToDefaultCompany)?.name || '',
          formData.contractTypes.find(assignedToDefaultCompany)?.name || '',
          formData.shifts.find(assignedToDefaultCompany)?.name || '',
          formData.leavePolicies.find(assignedToDefaultCompany)?.name || '',
          'DIRECTOR',
          '2024-01-15',
          '',
          '',
          '',
          'john.personal@email.com',
          '+92-321-1234567',
          '+92-321-7654321',
          'john.doe@company.com',
          '+92-321-1111111',
          '75500',
          'BACHELORS',
          'University of Karachi',
          '3.5 CGPA',
          '50000',
          'PKR',
          '',
          'Mary Doe',
          '+92-321-9999999',
          'Mother',
          'mary.doe@email.com',
          '456 Emergency Street, Karachi',
          '+92-321-8888888',
          'Yes',
          'INS-12345',
          'John Doe',
          'EMP-001',
          `${futureExampleYear}-12-31`,
        ]
        templateSheet.addRow(exampleRow)
        const exampleWorksheetRow = templateSheet.getRow(2)
        exampleWorksheetRow.font = { italic: true, color: { argb: 'FF666666' } }

        // Sheet 2: Complete field-by-field instructions
        const guideSheet = workbook.addWorksheet('Field Guide', {
          properties: { tabColor: { argb: 'FF0F766E' } },
          views: [{ state: 'frozen', ySplit: 5, showGridLines: false }],
        })
        guideSheet.mergeCells('A1:H1')
        guideSheet.getCell('A1').value = 'Employee Bulk Import — Field Guide'
        guideSheet.getCell('A1').font = { bold: true, size: 18, color: { argb: 'FFFFFFFF' } }
        guideSheet.getCell('A1').fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF0F766E' },
        }
        guideSheet.getCell('A1').alignment = { vertical: 'middle', horizontal: 'left' }
        guideSheet.getRow(1).height = 32

        guideSheet.mergeCells('A2:H2')
        guideSheet.getCell('A2').value =
          'Read this sheet before uploading. Errors are reported with the Excel row number and a plain-language correction. Email and CNIC uniqueness is checked against this file and existing HRMS records.'
        guideSheet.getCell('A2').font = { color: { argb: 'FF334155' }, size: 11 }
        guideSheet.getCell('A2').fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFE2E8F0' },
        }
        guideSheet.getCell('A2').alignment = { vertical: 'middle', wrapText: true }
        guideSheet.getRow(2).height = 42

        const legendItems = [
          { range: 'A3:B3', text: 'REQUIRED — must be completed', color: 'FFC2410C' },
          { range: 'C3:D3', text: 'CONDITIONAL — required in specific cases', color: 'FFD97706' },
          { range: 'E3:F3', text: 'OPTIONAL — complete when applicable', color: 'FF1D4ED8' },
          { range: 'G3:H3', text: 'Tip: use exact dropdown/reference values', color: 'FF475569' },
        ]
        legendItems.forEach(({ range, text, color }) => {
          guideSheet.mergeCells(range)
          const cell = guideSheet.getCell(range.split(':')[0])
          cell.value = text
          cell.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 }
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color } }
          cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
        })
        guideSheet.getRow(3).height = 28

        const guideHeaderRowNumber = 5
        const guideHeaders = [
          'Section',
          'Field in Employee Data Entry',
          'Importance',
          'What to enter',
          'Accepted format / values',
          'Validation rules',
          'Example',
          'How to correct an error',
        ]
        guideSheet.addRow([])
        guideSheet.addRow(guideHeaders)
        const guideHeaderRow = guideSheet.getRow(guideHeaderRowNumber)
        guideHeaderRow.height = 34
        guideHeaderRow.eachCell((cell) => {
          cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } }
          cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }
        })

        BULK_FIELD_GUIDE.forEach((item, index) => {
          const row = guideSheet.addRow([
            item.section,
            item.field,
            item.requirement,
            item.description,
            item.acceptedFormat,
            item.validationRules,
            item.example,
            item.correction,
          ])
          row.height = 58
          row.alignment = { vertical: 'top', wrapText: true }
          if (index % 2 === 1) {
            row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } }
          }
          const requirementCell = row.getCell(3)
          requirementCell.font = {
            bold: true,
            color: {
              argb:
                item.requirement === 'Required'
                  ? 'FF991B1B'
                  : item.requirement === 'Conditional'
                    ? 'FF92400E'
                    : 'FF1E40AF',
            },
          }
          requirementCell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: {
              argb:
                item.requirement === 'Required'
                  ? 'FFFEE2E2'
                  : item.requirement === 'Conditional'
                    ? 'FFFEF3C7'
                    : 'FFDBEAFE',
            },
          }
        })
        guideSheet.columns = [
          { width: 20 },
          { width: 42 },
          { width: 15 },
          { width: 34 },
          { width: 45 },
          { width: 62 },
          { width: 30 },
          { width: 58 },
        ]
        guideSheet.autoFilter = {
          from: `A${guideHeaderRowNumber}`,
          to: `H${guideHeaderRowNumber + BULK_FIELD_GUIDE.length}`,
        }

        // Sheet 3: Reference data for dropdowns
        const referenceSheet = workbook.addWorksheet('Reference Data', {
          properties: { tabColor: { argb: 'FF1D4ED8' } },
          views: [{ showGridLines: false }],
        })

        // Prepare dropdown lists
        const dropdownLists = {
          COMPANIES: formData.companies.map((company: any) => company.name),
          DEPARTMENTS: formData.departments.map((d: any) => d.name),
          DESIGNATIONS: formData.designations.map((d: any) => d.title),
          CONTRACT_TYPES: formData.contractTypes.map((c: any) => c.name),
          SHIFTS: formData.shifts.map((s: any) => s.name),
          LEAVE_POLICIES: formData.leavePolicies.map((l: any) => l.name),
          EMPLOYMENT_TYPES: formData.employmentTypes.map((e: any) => e.name),
          GENDERS: ['MALE', 'FEMALE'],
          MARITAL_STATUS: ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED', 'SEPARATED'],
          BLOOD_GROUPS: [
            'A_POSITIVE',
            'A_NEGATIVE',
            'B_POSITIVE',
            'B_NEGATIVE',
            'O_POSITIVE',
            'O_NEGATIVE',
            'AB_POSITIVE',
            'AB_NEGATIVE',
          ],
          ROLES: ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'],
          USER_RANKS: ['EMPLOYEE', 'LINE_MANAGER', 'DIRECTOR'],
          EDUCATION_LEVELS: [
            'PRIMARY',
            'SECONDARY',
            'HIGHER_SECONDARY',
            'BACHELORS',
            'MASTERS',
            'PHD',
            'DIPLOMA',
            'CERTIFICATE',
            'PROFESSIONAL',
          ],
          CURRENCIES: ['PKR', 'USD', 'EUR', 'GBP'],
          YES_NO: ['Yes', 'No'],
        }

        if (dropdownLists.COMPANIES.length === 0) {
          throw new Error(
            'No active companies are available. Add or activate a company before downloading the template.',
          )
        }

        // Add dropdown lists to reference sheet and track their positions
        let currentRow = 1
        const listNames: Record<string, string> = {}

        Object.entries(dropdownLists).forEach(([key, values]) => {
          // Add title
          referenceSheet.getCell(`A${currentRow}`).value = key
          referenceSheet.getCell(`A${currentRow}`).font = { bold: true, size: 12 }
          referenceSheet.getCell(`A${currentRow}`).fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFD9E1F2' },
          }
          currentRow++

          const startRow = currentRow
          // Add values
          values.forEach((value: string) => {
            referenceSheet.getCell(`A${currentRow}`).value = value
            currentRow++
          })
          const endRow = currentRow - 1

          if (values.length > 0) {
            // Named ranges are required for reliable validation lists on another sheet.
            workbook.definedNames.add(`'Reference Data'!$A$${startRow}:$A$${endRow}`, key)
            listNames[key] = key
          }

          currentRow++ // Add empty row for spacing
        })

        // Set column width for reference sheet
        referenceSheet.getColumn(1).width = 90

        // Add notes
        currentRow++
        const notesStartRow = currentRow
        referenceSheet.getCell(`A${currentRow++}`).value = 'IMPORTANT NOTES:'
        referenceSheet.getCell(`A${currentRow++}`).value =
          '1. Red/orange headers with * and pale-yellow columns are REQUIRED'
        referenceSheet.getCell(`A${currentRow++}`).value =
          '2. Amber headers are CONDITIONAL; blue headers are OPTIONAL'
        referenceSheet.getCell(`A${currentRow++}`).value =
          '3. Read the Field Guide sheet for rules and plain-language corrections for every field'
        referenceSheet.getCell(`A${currentRow++}`).value =
          '4. Use dropdowns in Employee Data Entry to select listed values'
        referenceSheet.getCell(`A${currentRow++}`).value =
          '5. Date format: YYYY-MM-DD (e.g., 2026-08-01)'
        referenceSheet.getCell(`A${currentRow++}`).value =
          '6. CNIC format: 12345-1234567-1 (with dashes) and must be unique'
        referenceSheet.getCell(`A${currentRow++}`).value = '7. Phone format: +92-321-1234567'
        referenceSheet.getCell(`A${currentRow++}`).value =
          '8. Login email must be valid and unique'
        referenceSheet.getCell(`A${currentRow++}`).value =
          '9. If User Rank = EMPLOYEE, Line Manager is required'
        referenceSheet.getCell(`A${currentRow++}`).value =
          '10. If User Rank = LINE_MANAGER, Directors are required'
        referenceSheet.getCell(`A${currentRow++}`).value =
          '11. Password must be at least 6 characters and employee must be at least 18 years old'
        referenceSheet.getCell(`A${currentRow++}`).value =
          '12. Select Company from its dropdown. For multiple companies, add exact names separated by commas; every employment option must belong to at least one selected company'
        for (let rowNumber = notesStartRow; rowNumber < currentRow; rowNumber++) {
          const row = referenceSheet.getRow(rowNumber)
          row.height = 32
          row.alignment = { vertical: 'middle', wrapText: true }
        }

        // Map headers to dropdown lists
        const headerToList: Record<string, string> = {
          '*Gender': 'GENDERS',
          '*Marital Status': 'MARITAL_STATUS',
          '*Blood Group': 'BLOOD_GROUPS',
          '*Role': 'ROLES',
          '*Department': 'DEPARTMENTS',
          '*Designation': 'DESIGNATIONS',
          '*Employment Type': 'EMPLOYMENT_TYPES',
          '*Contract Type': 'CONTRACT_TYPES',
          '*Shift': 'SHIFTS',
          '*Leave Policy': 'LEAVE_POLICIES',
          '*User Rank': 'USER_RANKS',
          'Education Level': 'EDUCATION_LEVELS',
          'Currency (default: PKR)': 'CURRENCIES',
          'Has Insurance (Yes/No)': 'YES_NO',
          [BULK_COMPANIES_HEADER]: 'COMPANIES',
        }

        // Helper to convert column index to Excel column letter
        const getColumnLetter = (index: number): string => {
          let letter = ''
          let num = index
          while (num >= 0) {
            letter = String.fromCharCode((num % 26) + 65) + letter
            num = Math.floor(num / 26) - 1
          }
          return letter
        }

        // Add data validation (dropdowns) to template sheet
        templateHeaders.forEach((header, index) => {
          const listKey = headerToList[header]
          if (listKey && listNames[listKey]) {
            const columnLetter = getColumnLetter(index)
            const isCompanyColumn = header === BULK_COMPANIES_HEADER
            const guide = guideByField.get(header)!
            const fieldLabel = header.replace(/^\*/, '')
            const promptTitle = limitExcelValidationText(`Select ${fieldLabel}`, 32)
            const prompt = limitExcelValidationText(
              isCompanyColumn
                ? 'Choose an active company from the dropdown. For multiple companies, enter exact company names separated by commas.'
                : `${guide.description} Allowed: ${guide.acceptedFormat}. ${guide.validationRules}`,
              255,
            )
            const validationError = limitExcelValidationText(
              isCompanyColumn
                ? 'Select an active company from the dropdown. Multiple exact company names may be separated by commas.'
                : `${guide.correction} Allowed: ${guide.acceptedFormat}.`,
              255,
            )

            // Apply validation to 1000 rows
            for (let row = 2; row <= 1000; row++) {
              const cell = templateSheet.getCell(`${columnLetter}${row}`)
              cell.dataValidation = {
                type: 'list',
                allowBlank: !header.startsWith('*'),
                formulae: [listNames[listKey]],
                showInputMessage: true,
                promptTitle,
                prompt,
                showErrorMessage: true,
                errorStyle: isCompanyColumn ? 'warning' : 'error',
                errorTitle: isCompanyColumn ? 'Check Company Selection' : 'Invalid Value',
                error: validationError,
              }
            }
          }
        })

        // Generate and download file
        const buffer = await workbook.xlsx.writeBuffer()
        const blob = new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `Bulk_Employee_Import_Template_${this.getFormattedDate()}.xlsx`
        link.click()
        window.URL.revokeObjectURL(url)

        return true
      } catch (error) {
        console.error('Failed to generate bulk import template:', error)
        throw error
      }
    },

    // Parse Excel file for bulk import
    async parseBulkImportFile(file: File) {
      const extension = file.name.split('.').pop()?.toLowerCase()
      if (!extension || !['xlsx', 'xls'].includes(extension)) {
        throw new Error('Please upload a valid Excel file (.xlsx or .xls)')
      }

      const fileBuffer = await file.arrayBuffer()
      const workbook = XLSX.read(fileBuffer, { type: 'array', cellDates: true })
      const sheetName = workbook.SheetNames[0]
      const worksheet = sheetName ? workbook.Sheets[sheetName] : undefined
      if (!worksheet) throw new Error('The Excel file does not contain a worksheet')

      const rows = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
        header: 1,
        raw: true,
        defval: '',
        blankrows: true,
      })
      if (rows.length < 2) throw new Error('No employee data found in the Excel file')

      const headers = (rows[0] || []).map((header) => normalizeBulkValue(header))
      const duplicateHeaders = headers.filter(
        (header, index) => header && headers.indexOf(header) !== index,
      )
      if (duplicateHeaders.length > 0) {
        throw new Error(`Duplicate column(s): ${Array.from(new Set(duplicateHeaders)).join(', ')}`)
      }

      const requiredHeaders = BULK_IMPORT_HEADERS.filter((header) => header.startsWith('*'))
      const missingHeaders = requiredHeaders.filter((header) => !headers.includes(header))
      if (missingHeaders.length > 0) {
        throw new Error(
          `Missing required column(s): ${missingHeaders.join(', ')}. Please use a freshly downloaded template.`,
        )
      }

      const formatDateCell = (value: unknown): string => {
        let dateParts: { year: number; month: number; day: number } | null = null
        if (value instanceof Date && !Number.isNaN(value.getTime())) {
          dateParts = {
            year: value.getUTCFullYear(),
            month: value.getUTCMonth() + 1,
            day: value.getUTCDate(),
          }
        } else if (typeof value === 'number') {
          const parsed = XLSX.SSF.parse_date_code(value)
          if (parsed) dateParts = { year: parsed.y, month: parsed.m, day: parsed.d }
        }

        if (!dateParts) return normalizeBulkValue(value)
        return `${String(dateParts.year).padStart(4, '0')}-${String(dateParts.month).padStart(2, '0')}-${String(dateParts.day).padStart(2, '0')}`
      }

      const parsedRows = rows.slice(1).flatMap((cells, rowIndex) => {
        const row: Record<string, string | number> = { __rowNumber: rowIndex + 2 }
        headers.forEach((header, columnIndex) => {
          if (!header) return
          const value = cells?.[columnIndex]
          row[header] = BULK_DATE_HEADERS.has(header)
            ? formatDateCell(value)
            : normalizeBulkValue(value)
        })

        const hasData = headers.some((header) => header && normalizeBulkValue(row[header]))
        const isExample =
          row['*First Name'] === 'John' &&
          row['*Last Name'] === 'Doe' &&
          row['*Email (Login Email)'] === 'john.doe@company.com'
        return hasData && !isExample ? [row] : []
      })

      if (parsedRows.length === 0) {
        throw new Error('No employee records found. Add rows below the example row and try again.')
      }

      return parsedRows
    },

    // Validate bulk import data
    async validateBulkImportData(data: any[]) {
      const errors: Record<number, string[]> = {}
      const [formData, existingEmployees] = await Promise.all([
        this.fetchFormDataForValidation(),
        this.fetchEmployeesForBulkImport(),
      ])

      const emailCounts = new Map<string, number>()
      const cnicCounts = new Map<string, number>()
      data.forEach((row) => {
        const email = normalizeBulkKey(row['*Email (Login Email)'])
        const cnic = normalizeBulkKey(row['*CNIC (Format: 12345-1234567-1)'])
        if (email) emailCounts.set(email, (emailCounts.get(email) || 0) + 1)
        if (cnic) cnicCounts.set(cnic, (cnicCounts.get(cnic) || 0) + 1)
      })

      const existingEmails = new Set(
        existingEmployees.map((employee: any) => normalizeBulkKey(employee.email)),
      )
      const existingCnics = new Set(
        existingEmployees.map((employee: any) => normalizeBulkKey(employee.cnic)),
      )
      const employeeReferences = [
        ...existingEmployees,
        ...data.map((row, index) => ({
          firstName: normalizeBulkValue(row['*First Name']),
          lastName: normalizeBulkValue(row['*Last Name']),
          email: normalizeBulkValue(row['*Email (Login Email)']),
          userRank: normalizeBulkValue(row['*User Rank']).toUpperCase(),
          __importRow: index,
        })),
      ]
      const now = new Date()
      const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`

      const validateSupervisor = (
        reference: string,
        expectedRanks: string[],
        rowIndex: number,
        rowErrors: string[],
        label: string,
      ) => {
        const matches = getBulkEmployeeMatch(employeeReferences, reference).filter(
          (employee: any) => employee.__importRow !== rowIndex,
        )
        if (matches.length === 0) {
          rowErrors.push(`${label} "${reference}" was not found; use the exact email address`)
        } else if (matches.length > 1) {
          rowErrors.push(`${label} "${reference}" is ambiguous; use the exact email address`)
        } else if (!expectedRanks.includes(normalizeBulkValue(matches[0].userRank).toUpperCase())) {
          rowErrors.push(`${label} "${reference}" does not have the required rank`)
        }
      }

      data.forEach((row, index) => {
        const rowErrors: string[] = []
        const value = (field: string) => normalizeBulkValue(row[field])

        // Required field validations
        const firstName = value('*First Name')
        const lastName = value('*Last Name')
        const email = value('*Email (Login Email)').toLowerCase()
        const password = value('*Password')
        if (!firstName) rowErrors.push('First Name is required')
        else if (firstName.length < 2 || firstName.length > 50)
          rowErrors.push('First Name must be between 2 and 50 characters')
        if (!lastName) rowErrors.push('Last Name is required')
        else if (lastName.length < 2 || lastName.length > 50)
          rowErrors.push('Last Name must be between 2 and 50 characters')
        if (!email) rowErrors.push('Email is required')
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
          rowErrors.push('Email must look like name@company.com')
        else if ((emailCounts.get(email) || 0) > 1)
          rowErrors.push('Email is duplicated in this file')
        else if (existingEmails.has(email)) rowErrors.push('Email already exists in the system')
        if (!password) rowErrors.push('Password is required')
        else if (password.length < 6) rowErrors.push('Password must be at least 6 characters')

        // CNIC validation
        const cnicPattern = /^\d{5}-\d{7}-\d$/
        const cnic = value('*CNIC (Format: 12345-1234567-1)')
        if (!cnic) {
          rowErrors.push('CNIC is required')
        } else if (!cnicPattern.test(cnic)) {
          rowErrors.push('CNIC format must be 12345-1234567-1')
        } else if ((cnicCounts.get(normalizeBulkKey(cnic)) || 0) > 1)
          rowErrors.push('CNIC is duplicated in this file')
        else if (existingCnics.has(normalizeBulkKey(cnic)))
          rowErrors.push('CNIC already exists in the system')

        // Date validations
        const dateOfBirth = value('*Date of Birth (YYYY-MM-DD)')
        const cnicExpiry = value('*CNIC Expiry (YYYY-MM-DD)')
        const dateOfJoining = value('*Date of Joining (YYYY-MM-DD)')
        const dateOfExit = value('Date of Exit (YYYY-MM-DD)')
        if (!dateOfBirth) {
          rowErrors.push('Date of Birth is required')
        } else if (!this.isValidDate(dateOfBirth)) {
          rowErrors.push('Date of Birth must be in YYYY-MM-DD format')
        } else if (!this.isValidAge(dateOfBirth)) {
          rowErrors.push('Employee must be at least 18 years old')
        }

        if (!cnicExpiry) {
          rowErrors.push('CNIC Expiry is required')
        } else if (!this.isValidDate(cnicExpiry)) {
          rowErrors.push('CNIC Expiry must be in YYYY-MM-DD format')
        } else if (cnicExpiry < today) rowErrors.push('CNIC has expired; enter a current expiry date')

        if (!dateOfJoining) {
          rowErrors.push('Date of Joining is required')
        } else if (!this.isValidDate(dateOfJoining)) {
          rowErrors.push('Date of Joining must be in YYYY-MM-DD format')
        }
        if (dateOfExit && !this.isValidDate(dateOfExit))
          rowErrors.push('Date of Exit must be in YYYY-MM-DD format')
        else if (dateOfExit && this.isValidDate(dateOfJoining) && dateOfExit < dateOfJoining)
          rowErrors.push('Date of Exit cannot be before Date of Joining')

        const companyNames = splitBulkList(row[BULK_COMPANIES_HEADER])
        const selectedCompanies = companyNames
          .map((companyName) => findBulkOption(formData.companies, companyName, ['name']))
          .filter(Boolean)
        if (companyNames.length === 0) rowErrors.push('At least one Company is required')
        companyNames.forEach((companyName) => {
          if (!findBulkOption(formData.companies, companyName, ['name']))
            rowErrors.push(`Company "${companyName}" not found in the active company list`)
        })
        const companyIds = selectedCompanies.map((company: any) => company.id)

        // Dropdown validations
        const requiredDropdowns = [
          { field: '*Gender', data: formData.genders, type: 'enum' },
          { field: '*Marital Status', data: formData.maritalStatuses, type: 'enum' },
          { field: '*Blood Group', data: formData.bloodGroups, type: 'enum' },
          { field: '*Role', data: formData.roles, type: 'enum' },
          { field: '*User Rank', data: formData.userRanks, type: 'enum' },
          { field: '*Department', data: formData.departments, type: 'object' },
          { field: '*Designation', data: formData.designations, type: 'object' },
          { field: '*Employment Type', data: formData.employmentTypes, type: 'object' },
          { field: '*Contract Type', data: formData.contractTypes, type: 'object' },
          { field: '*Shift', data: formData.shifts, type: 'object' },
          { field: '*Leave Policy', data: formData.leavePolicies, type: 'object' },
        ]

        requiredDropdowns.forEach(({ field, data, type }) => {
          const fieldValue = value(field)
          if (!fieldValue) {
            rowErrors.push(`${field.replace('*', '')} is required`)
          } else if (type === 'enum') {
            if (!data.includes(fieldValue.toUpperCase())) {
              rowErrors.push(
                `${field.replace('*', '')} "${fieldValue}" is not allowed. Use one of: ${data.join(', ')}`,
              )
            }
          } else {
            const found = findBulkOption(data, fieldValue)
            if (!found) {
              rowErrors.push(
                `${field.replace('*', '')} "${fieldValue}" was not found. Copy an exact value from Reference Data.`,
              )
            } else if (
              field !== '*Designation' &&
              companyIds.length > 0 &&
              !isAvailableForCompanies(found, companyIds)
            ) {
              rowErrors.push(`${field.replace('*', '')} is not assigned to any selected company`)
            }
          }
        })

        const department = findBulkOption(formData.departments, value('*Department'))
        const designation = findBulkOption(formData.designations, value('*Designation'))
        if (
          department &&
          designation &&
          normalizeBulkKey(designation.department) !== normalizeBulkKey(department.name)
        ) {
          rowErrors.push('Designation is not assigned to the selected Department')
        }

        // Required address fields
        const requiredTextFields = [
          ['*Personal Address', 'Personal Address', 5, 500],
          ['*City', 'City', 2, 50],
          ['*State/Province', 'State/Province', 2, 50],
          ['*Country', 'Country', 2, 50],
          ['*Father/Husband Name', 'Father/Husband Name', 2, 100],
          ['*Position', 'Position', 2, 100],
        ] as const
        requiredTextFields.forEach(([field, label, minLength, maxLength]) => {
          const fieldValue = value(field)
          if (!fieldValue) rowErrors.push(`${label} is required`)
          else if (fieldValue.length < minLength)
            rowErrors.push(`${label} must be at least ${minLength} characters`)
          else if (fieldValue.length > maxLength)
            rowErrors.push(`${label} must not exceed ${maxLength} characters`)
        })

        // Conditional validations based on User Rank
        const userRank = value('*User Rank').toUpperCase()
        if (userRank === 'EMPLOYEE') {
          const lineManager = value('Line Manager (Required if User Rank=EMPLOYEE)')
          if (!lineManager) {
            rowErrors.push('Line Manager is required for EMPLOYEE rank')
          } else validateSupervisor(lineManager, ['LINE_MANAGER'], index, rowErrors, 'Line Manager')
        } else if (userRank === 'LINE_MANAGER') {
          const directors = splitBulkList(
            row['Directors (Comma-separated if User Rank=LINE_MANAGER)'],
          )
          if (directors.length === 0) {
            rowErrors.push('Directors are required for LINE_MANAGER rank')
          } else
            directors.forEach((director) =>
              validateSupervisor(director, ['DIRECTOR'], index, rowErrors, 'Director'),
            )
        }

        // Phone number validation (if provided)
        const phonePattern = /^\+92-\d{3}-\d{7}$/
        const phoneFields = [
          'Personal Mobile (+92-321-1234567)',
          'Official Mobile (+92-321-1234567)',
          'Phone (+92-321-1234567)',
          'Emergency Contact Phone (+92-321-1234567)',
          'Emergency Contact Alternate Phone (+92-321-1234567)',
        ]
        phoneFields.forEach((field) => {
          const fieldValue = value(field)
          if (fieldValue && !phonePattern.test(fieldValue)) {
            rowErrors.push(`${field.split('(')[0].trim()} must be in format +92-321-1234567`)
          }
        })

        const optionalEmailFields = [
          'Manager Email',
          'Personal Email',
          'Official Email',
          'Emergency Contact Email',
        ]
        optionalEmailFields.forEach((field) => {
          const fieldValue = value(field)
          if (fieldValue && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fieldValue))
            rowErrors.push(`${field} must look like name@company.com`)
        })

        const optionalLengthFields = [
          ['Zip Code', 3, 10],
          ['Education Institute', 2, 200],
          ['Education Grade/GPA', 1, 20],
          ['Emergency Contact Name', 2, 100],
          ['Emergency Contact Relation', 2, 50],
          ['Emergency Contact Address', 5, 500],
        ] as const
        optionalLengthFields.forEach(([field, minLength, maxLength]) => {
          const fieldValue = value(field)
          if (fieldValue && (fieldValue.length < minLength || fieldValue.length > maxLength))
            rowErrors.push(`${field} must be between ${minLength} and ${maxLength} characters`)
        })

        const emergencyName = value('Emergency Contact Name')
        const emergencyPhone = value('Emergency Contact Phone (+92-321-1234567)')
        if (emergencyName && !emergencyPhone)
          rowErrors.push('Emergency Contact Phone is required when a contact name is provided')
        if (emergencyPhone && !emergencyName)
          rowErrors.push('Emergency Contact Name is required when a contact phone is provided')

        const salary = value('Salary')
        if (salary && (!Number.isFinite(Number(salary)) || Number(salary) < 0))
          rowErrors.push('Salary must be a number greater than or equal to 0')
        const currency = value('Currency (default: PKR)')
        if (currency && !formData.currencies.includes(currency.toUpperCase()))
          rowErrors.push(
            `Currency "${currency}" is not allowed. Use one of: ${formData.currencies.join(', ')}`,
          )
        const education = value('Education Level')
        if (education && !formData.educationLevels.includes(education.toUpperCase()))
          rowErrors.push(
            `Education Level "${education}" is not allowed. Use one of: ${formData.educationLevels.join(', ')}`,
          )

        // Insurance validation
        const hasInsurance = value('Has Insurance (Yes/No)').toUpperCase()
        if (hasInsurance) {
          if (!['YES', 'NO'].includes(hasInsurance)) {
            rowErrors.push('Has Insurance must be "Yes" or "No"')
          }
        }
        if (hasInsurance === 'YES') {
          const requiredInsuranceFields = [
            'Insurance Card No',
            'Insurance Insured Name',
            'Insurance Employee No',
            'Insurance Valid Upto (YYYY-MM-DD)',
          ]
          requiredInsuranceFields.forEach((field) => {
            if (!value(field)) rowErrors.push(`${field.replace(' (YYYY-MM-DD)', '')} is required when Has Insurance is Yes`)
          })
        }

        // Optional date validations
        if (
          value('Insurance Valid Upto (YYYY-MM-DD)') &&
          !this.isValidDate(value('Insurance Valid Upto (YYYY-MM-DD)'))
        ) {
          rowErrors.push('Insurance Valid Upto must be in YYYY-MM-DD format')
        } else if (
          value('Insurance Valid Upto (YYYY-MM-DD)') &&
          value('Insurance Valid Upto (YYYY-MM-DD)') < today
        )
          rowErrors.push('Insurance coverage has expired; enter a current validity date')

        if (rowErrors.length > 0) {
          errors[index] = rowErrors
        }
      })

      this.bulkImportErrors = errors
      return Object.keys(errors).length === 0
    },

    // Fetch form data for validation
    async fetchFormDataForValidation() {
      try {
        const response = await api.get('/employees/form-data')
        if (!response.data.success) {
          throw new Error('Failed to fetch form data')
        }

        return {
          departments: response.data.data.departments,
          designations: response.data.data.designations,
          contractTypes: response.data.data.contractTypes,
          shifts: response.data.data.shifts,
          leavePolicies: response.data.data.leavePolicies,
          employmentTypes: response.data.data.employmentTypes,
          companies: response.data.data.companies,
          genders: ['MALE', 'FEMALE'],
          maritalStatuses: ['SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED', 'SEPARATED'],
          bloodGroups: [
            'A_POSITIVE',
            'A_NEGATIVE',
            'B_POSITIVE',
            'B_NEGATIVE',
            'O_POSITIVE',
            'O_NEGATIVE',
            'AB_POSITIVE',
            'AB_NEGATIVE',
          ],
          roles: ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'],
          userRanks: ['EMPLOYEE', 'LINE_MANAGER', 'DIRECTOR'],
          educationLevels: [
            'PRIMARY',
            'SECONDARY',
            'HIGHER_SECONDARY',
            'BACHELORS',
            'MASTERS',
            'PHD',
            'DIPLOMA',
            'CERTIFICATE',
            'PROFESSIONAL',
          ],
          currencies: ['PKR', 'USD', 'EUR', 'GBP'],
        }
      } catch (error) {
        console.error('Error fetching form data:', error)
        throw error
      }
    },

    async fetchEmployeesForBulkImport() {
      const response = await api.get('/employees', { params: { limit: 10000, page: 1 } })
      if (!response.data.success) throw new Error('Failed to fetch existing employees')
      return response.data.data.employees || []
    },

    getBulkImportErrorMessage(error: unknown) {
      return getHumanReadableBulkError(error)
    },

    // Helper: Validate date format
    isValidDate(dateString: string): boolean {
      const datePattern = /^\d{4}-\d{2}-\d{2}$/
      if (!datePattern.test(dateString)) return false
      const [year, month, day] = dateString.split('-').map(Number)
      const date = new Date(Date.UTC(year, month - 1, day))
      return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
      )
    },

    // Helper: Validate minimum employment age
    isValidAge(dateOfBirth: string): boolean {
      const dob = new Date(`${dateOfBirth}T00:00:00`)
      const today = new Date()
      let age = today.getFullYear() - dob.getFullYear()
      const monthDiff = today.getMonth() - dob.getMonth()
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
        age--
      }
      return age >= 18
    },

    // Process bulk import
    async processBulkImport() {
      this.isBulkImporting = true
      this.bulkImportProgress = {
        total: this.bulkImportData.length,
        current: 0,
        success: 0,
        failed: 0,
      }

      const results: any[] = []
      try {
        const [formData, knownEmployees] = await Promise.all([
          this.fetchFormDataForValidation(),
          this.fetchEmployeesForBulkImport(),
        ])
        const rankPriority: Record<string, number> = { DIRECTOR: 0, LINE_MANAGER: 1, EMPLOYEE: 2 }
        const processingOrder = this.bulkImportData
          .map((row, index) => ({ row, index }))
          .sort(
            (left, right) =>
              (rankPriority[normalizeBulkValue(left.row['*User Rank']).toUpperCase()] ?? 3) -
              (rankPriority[normalizeBulkValue(right.row['*User Rank']).toUpperCase()] ?? 3),
          )

        for (const { row: rowData, index } of processingOrder) {
          const excelRow = Number(rowData.__rowNumber) || index + 2
          if (this.bulkImportErrors[index]) {
            this.bulkImportProgress.current++
            this.bulkImportProgress.failed++
            results.push({ row: excelRow, success: false, error: 'Validation errors - skipped' })
            continue
          }

          try {
            const employeeData = await this.mapRowToEmployeeData(rowData, formData, knownEmployees)
            const response = await api.post('/employees', employeeData)
            const createdEmployee = response.data?.data?.user
            if (createdEmployee) knownEmployees.push(createdEmployee)

            this.bulkImportProgress.success++
            results.push({ row: excelRow, success: true, data: createdEmployee })
          } catch (error: any) {
            const errorMessage = this.getBulkImportErrorMessage(error)
            this.bulkImportProgress.failed++
            this.bulkImportErrors[index] = [errorMessage]
            results.push({ row: excelRow, success: false, error: errorMessage })
          }

          this.bulkImportProgress.current++
        }

        return results.sort((left, right) => left.row - right.row)
      } finally {
        this.isBulkImporting = false
      }
    },

    // Map Excel row to employee data
    async mapRowToEmployeeData(row: any, formData: any, knownEmployees: any[]) {
      const formDataToSend = new FormData()
      const value = (field: string) => normalizeBulkValue(row[field])

      // Generate employeeId from department
      const departmentName = value('*Department') || 'GEN'
      const deptPrefix = departmentName.substring(0, 3).toUpperCase()
      const timestamp = Date.now().toString().slice(-6)
      const randomNum = Math.floor(Math.random() * 100)
        .toString()
        .padStart(2, '0')
      const generatedEmployeeId = `${deptPrefix}-${timestamp}${randomNum}`

      // Required fields
      formDataToSend.append('employeeId', generatedEmployeeId)
      formDataToSend.append('firstName', value('*First Name'))
      formDataToSend.append('lastName', value('*Last Name'))
      formDataToSend.append('email', value('*Email (Login Email)').toLowerCase())
      formDataToSend.append('password', value('*Password'))
      formDataToSend.append('role', value('*Role').toUpperCase() || 'EMPLOYEE')
      formDataToSend.append('position', value('*Position'))
      formDataToSend.append('userRank', value('*User Rank').toUpperCase())

      // Personal info
      formDataToSend.append('fatherHusbandName', value('*Father/Husband Name'))
      formDataToSend.append('cnic', value('*CNIC (Format: 12345-1234567-1)'))
      formDataToSend.append('cnicExpiry', value('*CNIC Expiry (YYYY-MM-DD)'))
      formDataToSend.append('dateOfBirth', value('*Date of Birth (YYYY-MM-DD)'))
      formDataToSend.append('gender', value('*Gender').toUpperCase())
      formDataToSend.append('maritalStatus', value('*Marital Status').toUpperCase())
      formDataToSend.append('bloodGroup', value('*Blood Group').toUpperCase())
      formDataToSend.append('personalAddress', value('*Personal Address'))
      formDataToSend.append('city', value('*City'))
      formDataToSend.append('state', value('*State/Province'))
      formDataToSend.append('country', value('*Country') || 'Pakistan')
      formDataToSend.append('dateOfJoining', value('*Date of Joining (YYYY-MM-DD)'))

      const companyIds = splitBulkList(row[BULK_COMPANIES_HEADER]).map((companyName) => {
        const company = findBulkOption(formData.companies, companyName, ['name'])
        if (!company) throw new Error(`Company "${companyName}" was not found`)
        return company.id
      })
      formDataToSend.append('companyIds', JSON.stringify(companyIds))

      // Map names to IDs
      const resourceMappings = [
        ['*Department', formData.departments, 'departmentId'],
        ['*Designation', formData.designations, 'designationId'],
        ['*Employment Type', formData.employmentTypes, 'employmentTypeId'],
        ['*Contract Type', formData.contractTypes, 'contractTypeId'],
        ['*Shift', formData.shifts, 'shiftId'],
        ['*Leave Policy', formData.leavePolicies, 'leaveId'],
      ] as const
      resourceMappings.forEach(([field, options, payloadField]) => {
        const option = findBulkOption(options, value(field))
        if (!option) throw new Error(`${field.replace('*', '')} was not found`)
        formDataToSend.append(payloadField, option.id)
      })

      const appendOptional = (
        payloadField: string,
        spreadsheetField: string,
        transform: (fieldValue: string) => string = (fieldValue) => fieldValue,
      ) => {
        const fieldValue = value(spreadsheetField)
        if (fieldValue) formDataToSend.append(payloadField, transform(fieldValue))
      }

      // Optional fields
      appendOptional('personalEmail', 'Personal Email', (fieldValue) => fieldValue.toLowerCase())
      appendOptional('personalMobile', 'Personal Mobile (+92-321-1234567)')
      appendOptional('officialMobile', 'Official Mobile (+92-321-1234567)')
      appendOptional('officialEmail', 'Official Email', (fieldValue) => fieldValue.toLowerCase())
      appendOptional('phone', 'Phone (+92-321-1234567)')
      appendOptional('zipCode', 'Zip Code')
      appendOptional('manager', 'Manager Email', (fieldValue) => fieldValue.toLowerCase())

      // Education
      appendOptional('education', 'Education Level', (fieldValue) => fieldValue.toUpperCase())
      appendOptional('educationInstitute', 'Education Institute')
      appendOptional('educationGrade', 'Education Grade/GPA')

      // Employment
      appendOptional('salary', 'Salary')
      appendOptional('currency', 'Currency (default: PKR)', (fieldValue) =>
        fieldValue.toUpperCase(),
      )
      appendOptional('dateOfExit', 'Date of Exit (YYYY-MM-DD)')

      // Emergency contact
      appendOptional('emergencyContactName', 'Emergency Contact Name')
      appendOptional('emergencyContactPhone', 'Emergency Contact Phone (+92-321-1234567)')
      appendOptional('emergencyContactRelation', 'Emergency Contact Relation')
      appendOptional('emergencyContactEmail', 'Emergency Contact Email', (fieldValue) =>
        fieldValue.toLowerCase(),
      )
      appendOptional('emergencyContactAddress', 'Emergency Contact Address')
      appendOptional(
        'emergencyContactAlternatePhone',
        'Emergency Contact Alternate Phone (+92-321-1234567)',
      )

      // Insurance fields
      if (value('Has Insurance (Yes/No)')) {
        const hasInsurance = value('Has Insurance (Yes/No)').toUpperCase()
        formDataToSend.append('hasInsurance', hasInsurance === 'YES' ? 'true' : 'false')
      }
      appendOptional('insuranceCardNo', 'Insurance Card No')
      appendOptional('insuranceInsuredName', 'Insurance Insured Name')
      appendOptional('insuranceEmployeeNo', 'Insurance Employee No')
      appendOptional('insuranceValidUpto', 'Insurance Valid Upto (YYYY-MM-DD)')

      const resolveSupervisor = (reference: string, expectedRank: string) => {
        const matches = getBulkEmployeeMatch(knownEmployees, reference).filter(
          (employee: any) => normalizeBulkValue(employee.userRank).toUpperCase() === expectedRank,
        )
        if (matches.length !== 1 || !matches[0].id) {
          throw new Error(
            `${expectedRank === 'LINE_MANAGER' ? 'Line Manager' : 'Director'} "${reference}" could not be resolved; use the exact email address`,
          )
        }
        return matches[0]
      }

      const userRank = value('*User Rank').toUpperCase()
      if (userRank === 'EMPLOYEE') {
        const lineManagerReference = value('Line Manager (Required if User Rank=EMPLOYEE)')
        const supervisor = resolveSupervisor(lineManagerReference, 'LINE_MANAGER')
        formDataToSend.append('supervisorId', supervisor.id)
      } else if (userRank === 'LINE_MANAGER') {
        const supervisorIds = splitBulkList(
          row['Directors (Comma-separated if User Rank=LINE_MANAGER)'],
        ).map((reference) => resolveSupervisor(reference, 'DIRECTOR').id)
        formDataToSend.append('supervisorIds', JSON.stringify(supervisorIds))
      }

      return formDataToSend
    },

    // Reset bulk import state
    resetBulkImport() {
      this.bulkImportData = []
      this.bulkImportErrors = {}
      this.showBulkImportPreview = false
      this.isBulkImporting = false
      this.bulkImportProgress = {
        total: 0,
        current: 0,
        success: 0,
        failed: 0,
      }
    },
  },
})
