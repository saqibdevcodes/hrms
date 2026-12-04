// Simple notification utility for the HRMS project
// This provides basic toast-like functionality without external dependencies

export interface NotificationOptions {
  type?: 'success' | 'error' | 'warning' | 'info'
  duration?: number
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
}

class NotificationManager {
  private container: HTMLElement | null = null
  private notifications: Set<HTMLElement> = new Set()

  private createContainer() {
    if (!this.container) {
      this.container = document.createElement('div')
      this.container.className = 'notification-container fixed top-4 right-4 z-50 space-y-2'
      document.body.appendChild(this.container)
    }
    return this.container
  }

  private createNotification(message: string, options: NotificationOptions = {}) {
    const {
      type = 'info',
      duration = 4000,
    } = options

    const notification = document.createElement('div')
    notification.className = `
      notification-item max-w-sm p-4 rounded-lg shadow-lg transform transition-all duration-300 ease-in-out
      ${this.getTypeClasses(type)}
    `.trim()

    notification.innerHTML = `
      <div class="flex items-center">
        <div class="flex-shrink-0">
          ${this.getIcon(type)}
        </div>
        <div class="ml-3 flex-1">
          <p class="text-sm font-medium">${message}</p>
        </div>
        <div class="ml-4 flex-shrink-0">
          <button class="notification-close inline-flex text-current hover:opacity-75">
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    `

    // Add close button functionality
    const closeButton = notification.querySelector('.notification-close')
    closeButton?.addEventListener('click', () => {
      this.removeNotification(notification)
    })

    // Auto-remove after duration
    if (duration > 0) {
      setTimeout(() => {
        this.removeNotification(notification)
      }, duration)
    }

    return notification
  }

  private getTypeClasses(type: string): string {
    switch (type) {
      case 'success':
        return 'bg-green-50 border border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-800 dark:text-green-200'
      case 'error':
        return 'bg-red-50 border border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-200'
      case 'warning':
        return 'bg-yellow-50 border border-yellow-200 text-yellow-800 dark:bg-yellow-900/20 dark:border-yellow-800 dark:text-yellow-200'
      default:
        return 'bg-blue-50 border border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-200'
    }
  }

  private getIcon(type: string): string {
    switch (type) {
      case 'success':
        return `<svg class="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
        </svg>`
      case 'error':
        return `<svg class="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
        </svg>`
      case 'warning':
        return `<svg class="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
        </svg>`
      default:
        return `<svg class="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
        </svg>`
    }
  }

  private removeNotification(notification: HTMLElement) {
    notification.style.opacity = '0'
    notification.style.transform = 'translateX(100%)'
    
    setTimeout(() => {
      if (this.container && this.container.contains(notification)) {
        this.container.removeChild(notification)
      }
      this.notifications.delete(notification)
    }, 300)
  }

  show(message: string, options: NotificationOptions = {}) {
    const container = this.createContainer()
    const notification = this.createNotification(message, options)
    
    container.appendChild(notification)
    this.notifications.add(notification)

    // Trigger animation
    requestAnimationFrame(() => {
      notification.style.opacity = '1'
      notification.style.transform = 'translateX(0)'
    })
  }

  success(message: string, options: Omit<NotificationOptions, 'type'> = {}) {
    this.show(message, { ...options, type: 'success' })
  }

  error(message: string, options: Omit<NotificationOptions, 'type'> = {}) {
    this.show(message, { ...options, type: 'error' })
  }

  warning(message: string, options: Omit<NotificationOptions, 'type'> = {}) {
    this.show(message, { ...options, type: 'warning' })
  }

  info(message: string, options: Omit<NotificationOptions, 'type'> = {}) {
    this.show(message, { ...options, type: 'info' })
  }

  clear() {
    this.notifications.forEach(notification => {
      this.removeNotification(notification)
    })
  }
}

// Create a singleton instance
const notificationManager = new NotificationManager()

// Export the notification functions
export const notify = {
  success: (message: string, options?: Omit<NotificationOptions, 'type'>) => 
    notificationManager.success(message, options),
  error: (message: string, options?: Omit<NotificationOptions, 'type'>) => 
    notificationManager.error(message, options),
  warning: (message: string, options?: Omit<NotificationOptions, 'type'>) => 
    notificationManager.warning(message, options),
  info: (message: string, options?: Omit<NotificationOptions, 'type'>) => 
    notificationManager.info(message, options),
  clear: () => notificationManager.clear(),
}

// Alternative exports for different naming preferences
export const toast = notify
export default notify

