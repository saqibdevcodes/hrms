// Notification debugging utility for frontend
export const debugNotificationSystem = () => {
  console.group('🔍 Notification System Debug')

  // Check if we're in development mode
  const isDev = import.meta.env.DEV
  console.log('Development mode:', isDev)

  // Check environment variables
  console.log('API Base URL:', import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000')

  // Check local storage for auth token
  const token = localStorage.getItem('auth-token') || localStorage.getItem('token')
  console.log('Auth token exists:', !!token)
  console.log('Auth token (first 50 chars):', token?.substring(0, 50) + '...')

  // Check if Socket.IO is available
  console.log('Socket.IO available:', typeof window !== 'undefined' && 'io' in window)

  // Try to get notification store state (if available)
  try {
    const pinia = (window as any).__VUE_DEVTOOLS_GLOBAL_HOOK__?.stores?.pinia
    if (pinia) {
      const notificationStore = pinia._s.get('notification')
      if (notificationStore) {
        console.log('Notification Store State:', {
          notifications: notificationStore.notifications,
          unreadCount: notificationStore.unreadCount,
          isConnected: notificationStore.isConnected,
          loading: notificationStore.loading,
          error: notificationStore.error,
        })
      } else {
        console.log('Notification store not found in Pinia')
      }
    } else {
      console.log('Pinia not accessible for debugging')
    }
  } catch (error) {
    console.log('Could not access store state:', error instanceof Error ? error.message : String(error))
  }

  console.groupEnd()

  return {
    testNotificationAPI: async () => {
      console.group('🧪 Testing Notification API')

      try {
        const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
        const token = localStorage.getItem('auth-token') || localStorage.getItem('token')

        if (!token) {
          console.error('No auth token found')
          return false
        }

        // Test unread count endpoint
        const response = await fetch(`${baseURL}/api/v1/notifications/unread-count`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        })

        console.log('API Response Status:', response.status)

        if (response.ok) {
          const data = await response.json()
          console.log('API Response Data:', data)
          return true
        } else {
          const errorData = await response.text()
          console.error('API Error:', errorData)
          return false
        }
      } catch (error) {
        console.error('API Test Error:', error)
        return false
      } finally {
        console.groupEnd()
      }
    },

    testSocketConnection: () => {
      console.group('🔌 Testing Socket Connection')

      try {
        const socket = (window as any).notificationSocket
        if (socket) {
          console.log('Socket exists:', true)
          console.log('Socket connected:', socket.connected)
          console.log('Socket ID:', socket.id)
        } else {
          console.log('No socket found on window object')
        }
      } catch (error) {
        console.error('Socket test error:', error)
      } finally {
        console.groupEnd()
      }
    },
  }
}

// Add to window for easy debugging
if (typeof window !== 'undefined') {
  ;(window as any).debugNotifications = debugNotificationSystem

  // Also add socket connection test
  import('./testSocketConnection').then(({ testSocketConnection, testNotificationSending }) => {
    ;(window as any).testSocketConnection = testSocketConnection
    ;(window as any).testNotificationSending = testNotificationSending
  })
}
