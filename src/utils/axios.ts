import axios from 'axios'
import Cookies from 'js-cookie'

// Create axios instance for Iris Communications HRMS
const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    'http://localhost:3000/api/v1',

  timeout: 10000,

  withCredentials: true,

  headers: {
    'X-Company': 'iris-communications',
  },
})

// Request interceptor to add auth token and cache busting
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    // Add cache busting for GET requests
    if (config.method?.toLowerCase() === 'get') {
      // Add timestamp to prevent caching
      const cacheBuster = new Date().getTime()
      config.params = {
        ...config.params,
        _t: cacheBuster,
      }

      // Add cache control headers
      config.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
      config.headers['Pragma'] = 'no-cache'
      config.headers['Expires'] = '0'
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.response?.status === 401) {
      console.error('401 AUTH ERROR')
      console.error('URL:', error.config?.url)
      console.error('Response:', error.response?.data)
      console.error(
        'Token exists:',
        !!Cookies.get('auth_token')
      )

      // TEMPORARILY DISABLE THESE:
      // Cookies.remove('auth_token')
      // Cookies.remove('user_data')
      // window.location.href = '/login'
    }

    return Promise.reject(error)
  },
)

export default api
