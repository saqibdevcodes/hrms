// Test Socket.IO connection utility
import { io } from 'socket.io-client'

export const testSocketConnection = async () => {
  console.group('🔌 Testing Socket.IO Connection')

  const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
  const token = localStorage.getItem('auth-token') || localStorage.getItem('token')

  console.log('🔗 Base URL:', baseURL)
  console.log('🎫 Token exists:', !!token)
  console.log('🎫 Token preview:', token?.substring(0, 50) + '...')

  if (!token) {
    console.error('❌ No authentication token found')
    console.groupEnd()
    return false
  }

  try {
    console.log('🔌 Creating socket connection...')
    const socket = io(baseURL, {
      auth: {
        token: token,
      },
      transports: ['websocket', 'polling'],
      timeout: 10000,
    })

    return new Promise((resolve) => {
      let resolved = false

      const cleanup = () => {
        socket.disconnect()
        console.groupEnd()
      }

      socket.on('connect', () => {
        console.log('✅ Socket connected successfully!')
        console.log('🆔 Socket ID:', socket.id)
        if (!resolved) {
          resolved = true
          cleanup()
          resolve(true)
        }
      })

      socket.on('connected', (data) => {
        console.log('✅ Authentication successful:', data)
      })

      socket.on('connect_error', (err) => {
        console.error('❌ Connection error:', err.message)
        console.error('❌ Full error:', err)
        if (!resolved) {
          resolved = true
          cleanup()
          resolve(false)
        }
      })

      socket.on('disconnect', (reason) => {
        console.log('🔌 Socket disconnected:', reason)
      })

      // Timeout after 10 seconds
      setTimeout(() => {
        if (!resolved) {
          console.error('❌ Connection timeout after 10 seconds')
          resolved = true
          cleanup()
          resolve(false)
        }
      }, 10000)
    })
  } catch (error) {
    console.error('❌ Error creating socket:', error)
    console.groupEnd()
    return false
  }
}

// Test notification sending
export const testNotificationSending = async () => {
  console.group('📤 Testing Notification Sending')

  const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'
  const token = localStorage.getItem('auth-token') || localStorage.getItem('token')

  if (!token) {
    console.error('❌ No authentication token found')
    console.groupEnd()
    return false
  }

  try {
    // Test by calling the leave request API to trigger a notification
    console.log('📤 Testing by creating a test leave request...')

    const response = await fetch(`${baseURL}/api/v1/leave-requests`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        leaveType: 'ANNUAL',
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // Tomorrow
        reason: 'Test notification system',
        comments: 'This is a test to check real-time notifications',
      }),
    })

    if (response.ok) {
      const data = await response.json()
      console.log('✅ Test leave request created:', data)
      console.log('📋 This should trigger notifications to admin/HR users')
      return true
    } else {
      const error = await response.text()
      console.error('❌ Failed to create test leave request:', error)
      return false
    }
  } catch (error) {
    console.error('❌ Error testing notification sending:', error)
    return false
  } finally {
    console.groupEnd()
  }
}

// Add to window for easy debugging
if (typeof window !== 'undefined') {
  ;(window as any).testSocketConnection = testSocketConnection
  ;(window as any).testNotificationSending = testNotificationSending
}
