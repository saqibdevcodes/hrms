import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import Cookies from 'js-cookie'
import api from '../utils/axios'

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'ADMIN' | 'HR' | 'MANAGER' | 'EMPLOYEE' | 'SUPERADMIN'
  status: 'ACTIVE' | 'INACTIVE'
  isActive: boolean
  employeeId?: string
  department?: string
  designation?: string
  position?: string
  userRank?: string
  avatar?: string
  profilePicture?: string | null
  userD?: any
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
  employee?: {
    id: string
    employeeId: string
    firstName: string
    lastName: string
    department: string
    designation: string
    position: string
    phone?: string
    personalMobile?: string
    profilePicture?: string | null
  }
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResponse {
  success: boolean
  user?: User
  token?: string
  error?: string
}

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref<User | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => currentUser.value !== null)
  const isSuperAdmin = computed(() => {
    const role = (currentUser.value?.role || '').toUpperCase()
    return role === 'SUPERADMIN' || role === 'SUPER_ADMIN'
  })
  const isAdmin = computed(() => {
    const role = (currentUser.value?.role || '').toUpperCase()
    return role === 'ADMIN' || role === 'SUPERADMIN' || role === 'SUPER_ADMIN'
  })
  const isHR = computed(() => {
    const role = (currentUser.value?.role || '').toUpperCase()
    const userRank = (currentUser.value?.userRank || '').toUpperCase()
    const dept = (currentUser.value?.department || currentUser.value?.employee?.department || '').toLowerCase()
    const desig = (currentUser.value?.designation || currentUser.value?.employee?.designation || '').toLowerCase()
    return (
      role === 'HR' ||
      userRank === 'HR' ||
      dept.includes('hr') ||
      dept.includes('human resources') ||
      desig.includes('hr') ||
      desig.includes('human resources')
    )
  })
  const isManager = computed(() => {
    const role = (currentUser.value?.role || '').toUpperCase()
    const userRank = (currentUser.value?.userRank || '').toUpperCase()
    return role === 'MANAGER' || userRank === 'LINE_MANAGER' || userRank === 'MANAGER'
  })
  const isEmployee = computed(() => currentUser.value?.role === 'EMPLOYEE')
  const isHROrAdmin = computed(
    () => isHR.value || isAdmin.value || isSuperAdmin.value,
  )
  const userRank = computed(() => currentUser.value?.userRank)
  const empData = JSON.parse(Cookies.get('empID') || '{}')
  const login = async (credentials: LoginCredentials): Promise<LoginResponse> => {
    isLoading.value = true
    error.value = null

    try {
      const response = await api.post('/auth/login', credentials)
      console.log(response)

      if (response.data.success) {
        const { user, token } = response.data.data

        // Store token in cookie (secure, httpOnly in production)
        Cookies.set('auth_token', token, {
          expires: 7, // 7 days
          secure: import.meta.env.MODE === 'production',
          sameSite: 'strict',
        })

        // Store user data
        currentUser.value = user
        Cookies.set('user_data', JSON.stringify(user), {
          expires: 7,
          secure: import.meta.env.MODE === 'production',
          sameSite: 'strict',
        })
        Cookies.set('empID', JSON.stringify(user.id))

        return { success: true, user, token }
      } else {
        throw new Error(response.data.message || 'Login failed')
      }
    } catch (err: string | any) {
      const errorMessage = err.response?.data?.message || err.message || 'Login failed'
      error.value = errorMessage
      console.error('Login error:', err)
      return { success: false, error: errorMessage }
    } finally {
      isLoading.value = false
    }
  }

  const logout = async () => {
    try {
      // Call logout endpoint to invalidate token on server
      await api.post('/auth/logout')
    } catch (err) {
      console.error('Logout error:', err)
    } finally {
      // Clear local state regardless of API call success
      currentUser.value = null
      error.value = null

      // Remove cookies
      Cookies.remove('auth_token')
      Cookies.remove('user_data')
      Cookies.remove('empID')
    }
  }

  const loadUserFromCookies = () => {
    const userData = Cookies.get('user_data')

    if (!userData) return

    try {
      currentUser.value = JSON.parse(userData)
    } catch (err) {
      console.error(
        'Failed to parse user data from cookies:',
        err,
      )

      currentUser.value = null
      Cookies.remove('user_data', { path: '/' })
    }
  }

  const updateProfile = (updates: Partial<User>) => {
    if (currentUser.value) {
      currentUser.value = { ...currentUser.value, ...updates }
      Cookies.set('user_data', JSON.stringify(currentUser.value), {
        expires: 7,
        secure: import.meta.env.MODE === 'production',
        sameSite: 'strict',
      })
    }
  }

  const checkAuthStatus = async (): Promise<boolean> => {
    try {
      // Do NOT check auth_token with js-cookie.
      // It is HttpOnly and intentionally invisible to JavaScript.

      const response = await api.get('/auth/me')

      if (response.data.success && response.data.data) {
        currentUser.value = response.data.data

        Cookies.set(
          'user_data',
          JSON.stringify(response.data.data),
          {
            expires: 7,
            secure: window.location.protocol === 'https:',
            sameSite: 'lax',
            path: '/',
          },
        )

        return true
      }

      // Session doesn't exist
      currentUser.value = null
      Cookies.remove('user_data', { path: '/' })
      Cookies.remove('empID', { path: '/' })

      return false
    } catch (err) {
      console.error('Auth verification failed:', err)

      currentUser.value = null
      Cookies.remove('user_data', { path: '/' })
      Cookies.remove('empID', { path: '/' })

      return false
    }
  }

  const fetchUserProfile = async () => {
    try {
      const response = await api.get('/auth/profile')
      if (response.data.success) {
        const user = response.data.data
        currentUser.value = user
        Cookies.set('user_data', JSON.stringify(user), {
          expires: 7,
          secure: import.meta.env.MODE === 'production',
          sameSite: 'strict',
        })
        return user
      }
    } catch (err) {
      console.error('Failed to fetch user profile:', err)
      throw err
    }
  }

  const refreshToken = async (): Promise<boolean> => {
    try {
      const response = await api.post('/auth/refresh')
      if (response.data.success) {
        const { accessToken } = response.data.data
        Cookies.set('auth_token', accessToken, {
          expires: 7,
          secure: import.meta.env.MODE === 'production',
          sameSite: 'strict',
        })
        return true
      }
      return false
    } catch (err) {
      console.error('Token refresh failed:', err)
      logout()
      return false
    }
  }

  // Helper function to get user display name
  const getUserDisplayName = computed(() => {
    if (!currentUser.value) return ''
    return `${currentUser.value?.employee?.firstName} ${currentUser.value?.employee?.lastName}`
  })

  // Helper function to format role
  const getUserRoleDisplay = computed(() => {
    if (!currentUser.value) return ''
    return currentUser.value.role
      .replace('_', ' ')
      .toLowerCase()
      .replace(/\b\w/g, (l) => l.toUpperCase())
  })

  // Load user on store initialization
  loadUserFromCookies()

  // Add computed property for token
  const token = computed(() => Cookies.get('auth_token') || null)

  return {
    currentUser,
    token,
    isLoading,
    error,
    isAuthenticated,
    isAdmin,
    isHR,
    isManager,
    isEmployee,
    isHROrAdmin,
    isSuperAdmin,
    getUserDisplayName,
    getUserRoleDisplay,
    empData,
    userRank,
    login,
    logout,
    loadUserFromCookies,
    updateProfile,
    checkAuthStatus,
    fetchUserProfile,
    refreshToken,
  }
})
