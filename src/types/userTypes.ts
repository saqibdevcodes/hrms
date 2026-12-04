export interface User {
  id: string
  employeeId: string | null
  firstName: string
  lastName: string
  email: string
  role: 'ADMIN' | 'HR' | 'MANAGER' | 'EMPLOYEE' | 'SUPERADMIN'
  status: 'ACTIVE' | 'INACTIVE'
  isActive: boolean
  // Personal information
  personalAddress?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  dateOfBirth?: string
  cnic?: string
  personalEmail?: string
  personalMobile?: string
  officialEmail?: string
  // Employment information
  department?: string
  position?: string
  dateOfJoining?: string
  /** Compatibility alias for dateOfJoining (same value, legacy rows). */
  hireDate?: string
  // Related entities
  departmentEntity?: {
    id: string
    name: string
    description?: string
  }
  designation?: {
    id: string
    name: string
    description?: string
  }
  employmentType?: {
    id: string
    name: string
    description?: string
  }
  emergencyDetail?: unknown
  employee?: unknown
  createdAt: string
  updatedAt: string
}

// Alias for backward compatibility
export type Employee = User