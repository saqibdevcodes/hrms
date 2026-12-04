import api from '@/utils/axios'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import Swal from 'sweetalert2'

export interface OffDay {
  id: string
  date: string
  reason: string
  datetime: string
  createdAt: string
  updatedAt: string
}

export interface OffDayFormData {
  date: string
  reason: string
}

export interface OffDayFilters {
  search: string
  page: number
  limit: number
}

export const OffDay = defineStore('offDays', () => {
  const offDays = ref<OffDay[]>([])
  const isLoading = ref(false)
  const totalPages = ref(1)
  const currentPage = ref(1)
  const total = ref(0)
  const isSendingEmail = ref(false)
  const ifCc = ref(false)
  const ifBcc = ref(false)
  const showChartModal = ref(false)
  const editingId = ref('')
  const showModal = ref(false)
  const isEditing = ref(false)
  const selectedWeekday = ref('')
  const useDateRange = ref(false)
  const formData = ref<OffDayFormData & { endDate?: string }>({
    date: '',
    reason: '',
    endDate: '',
  })
  const emailData = ref({
    subject: 'Off Days Schedule',
    message: 'Please find attached the off days schedule chart.',
    cc: '',
    bcc: '',
  })
  const pagination = ref(true)
  const paginationPageSize = ref(10)
  const paginationPageSizeSelector = ref([10, 20, 50, 100])

  const closeModal = () => {
    showModal.value = false
    isEditing.value = false
    editingId.value = ''
    formData.value.date = ''
    formData.value.reason = ''
    formData.value.endDate = ''
    useDateRange.value = false
    selectedWeekday.value = ''
  }

  const fetchOffDays = async (filters?: Partial<OffDayFilters>) => {
    try {
      isLoading.value = true
      const params = new URLSearchParams()

      if (filters?.search) params.append('search', filters.search)
      if (filters?.page) params.append('page', filters.page.toString())
      if (filters?.limit) params.append('limit', filters.limit.toString())

      const response = await api.get(`/off-days?${params.toString()}`)

      if (response.data.success) {
        offDays.value = response.data.data
        totalPages.value = response.data.pagination.totalPages
        currentPage.value = response.data.pagination.page
        total.value = response.data.pagination.total
      }
    } catch (error) {
      console.error('Error fetching off days:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const createOffDay = async (data: OffDayFormData) => {
    try {
      isLoading.value = true
      const response = await api.post('/off-days', data)

      if (response.data.success) {
        await fetchOffDays()
        return { success: true, data: response.data.data }
      }
      return { success: false, message: response.data.message }
    } catch (error: any) {
      console.error('Error creating off day:', error)
      return {
        success: false,
        message: error.response?.data?.message || 'Error creating off day',
      }
    } finally {
      isLoading.value = false
    }
  }

  const updateOffDay = async (id: string, data: Partial<OffDayFormData>) => {
    try {
      isLoading.value = true
      const response = await api.put(`/off-days/${id}`, data)

      if (response.data.success) {
        await fetchOffDays()
        return { success: true, data: response.data.data }
      }
      return { success: false, message: response.data.message }
    } catch (error: any) {
      console.error('Error updating off day:', error)
      return {
        success: false,
        message: error.response?.data?.message || 'Error updating off day',
      }
    } finally {
      isLoading.value = false
    }
  }

  const deleteOffDay = async (id: string) => {
    try {
      isLoading.value = true
      const response = await api.delete(`/off-days/${id}`)

      if (response.data.success) {
        await fetchOffDays()
        return { success: true }
      }
      return { success: false, message: response.data.message }
    } catch (error: any) {
      console.error('Error deleting off day:', error)
      return {
        success: false,
        message: error.response?.data?.message || 'Error deleting off day',
      }
    } finally {
      isLoading.value = false
    }
  }

  const getOffDayById = async (id: string) => {
    try {
      const response = await api.get(`/off-days/${id}`)

      if (response.data.success) {
        return { success: true, data: response.data.data }
      }
      return { success: false, message: response.data.message }
    } catch (error: any) {
      console.error('Error fetching off day:', error)
      return {
        success: false,
        message: error.response?.data?.message || 'Error fetching off day',
      }
    }
  }

  const fetchOffDaysByDateRange = async (startDate: string, endDate: string) => {
    try {
      const response = await api.get(`/off-days/range?startDate=${startDate}&endDate=${endDate}`)

      if (response.data.success) {
        offDays.value = response.data.data
        return { success: true, data: response.data.data }
      }
      return { success: false, message: response.data.message }
    } catch (error) {
      console.error('Error fetching off days by date range:', error)
      throw error
    }
  }

  const generateOffSaturdays = async () => {
    // Step 1: Get date range and reason
    const result = await Swal.fire({
      title: 'Generate Off Saturdays',
      html: `
        <div class="text-left space-y-4">
          <details class="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-slate-700 dark:border-amber-800/70 dark:bg-amber-950/20 dark:text-slate-300">
            <summary class="cursor-pointer font-bold text-amber-950 dark:text-amber-100">Saturday planning notepad</summary>
            <p class="mt-2">Choose the date range and enter the reason to use for each off day.</p>
            <p class="mt-2">On the next step, choose whether the first Saturday is OFF or working. The following Saturdays alternate between the two.</p>
            <p class="mt-2">Review the date preview before confirming which Saturdays to create as off days.</p>
          </details>
          <div>
            <label class="block text-sm font-medium mb-1">Start Date</label>
            <input type="date" id="satStartDate" class="w-full border border-gray-300 rounded-md p-2" >
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">End Date</label>
            <input type="date" id="satEndDate" class="w-full border border-gray-300 rounded-md p-2" >
          </div>
          <div>
            <label class="block text-sm font-medium mb-1">Reason</label>
            <input type="text" id="satReason" class="w-full border border-gray-300 rounded-md p-2" value="Weekly Off - Saturday" >
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Next',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#8b5cf6',
      preConfirm: () => {
        const startDate = (document.getElementById('satStartDate') as HTMLInputElement).value
        const endDate = (document.getElementById('satEndDate') as HTMLInputElement).value
        const reason = (document.getElementById('satReason') as HTMLInputElement).value

        if (!startDate || !endDate) {
          Swal.showValidationMessage('Please select both start and end dates')
          return false
        }

        return { startDate, endDate, reason }
      },
    })

    if (!result.isConfirmed || !result.value) return

    try {
      const { startDate, endDate, reason } = result.value
      const allSaturdays: string[] = []

      const currentDate = new Date(startDate)
      const endDateObj = new Date(endDate)

      // Find all Saturdays in the range
      while (currentDate <= endDateObj) {
        if (currentDate.getDay() === 6) {
          // Saturday = 6
          allSaturdays.push(currentDate.toISOString().split('T')[0])
        }
        currentDate.setDate(currentDate.getDate() + 1)
      }

      if (allSaturdays.length === 0) {
        Swal.fire({
          title: 'No Saturdays Found',
          text: 'No Saturdays found in the selected date range.',
          icon: 'info',
          confirmButtonColor: '#10b981',
        })
        return
      }

      // Format the first Saturday date nicely
      const firstSaturday = new Date(allSaturdays[0])
      const formattedFirstSat = firstSaturday.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })

      // Step 2: Ask about the pattern - is first Saturday OFF or ON?
      const patternResult = await Swal.fire({
        title: 'Saturday Pattern',
        html: `
          <div class="text-left space-y-4">
            <p class="text-sm text-gray-600 mb-3">
              Found <strong>${allSaturdays.length} Saturdays</strong> in the selected range.
            </p>
            <p class="text-sm text-gray-700 mb-3">
              First Saturday: <strong>${formattedFirstSat}</strong>
            </p>
            <div class="bg-blue-50 p-3 rounded-lg text-sm text-gray-700 mb-4">
              <p class="font-semibold mb-2">📅 Alternating Pattern:</p>
              <p>The system will alternate between OFF and ON (working) Saturdays.</p>
            </div>
            <p class="text-sm font-semibold text-gray-800">
              Is the first Saturday (${formattedFirstSat.split(',')[0]}, ${allSaturdays[0]}) OFF or ON?
            </p>
          </div>
        `,
        showDenyButton: true,
        showCancelButton: true,
        confirmButtonText: '🔴 OFF (Holiday)',
        denyButtonText: '🟢 ON (Working)',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#ef4444',
        denyButtonColor: '#10b981',
        cancelButtonColor: '#6b7280',
      })

      if (patternResult.isDismissed) return

      const firstSaturdayIsOff = patternResult.isConfirmed // true if OFF, false if ON

      // Step 3: Generate alternating Saturdays
      const saturdaysToCreateAsOff: string[] = []

      allSaturdays.forEach((saturday, index) => {
        // If first Saturday is OFF: index 0,2,4,6... are OFF
        // If first Saturday is ON: index 1,3,5,7... are OFF
        const shouldBeOff = firstSaturdayIsOff ? index % 2 === 0 : index % 2 === 1 // Even indices (0,2,4...) // Odd indices (1,3,5...)

        if (shouldBeOff) {
          saturdaysToCreateAsOff.push(saturday)
        }
      })

      if (saturdaysToCreateAsOff.length === 0) {
        Swal.fire({
          title: 'No Off Days to Create',
          text: 'Based on your selection, no Saturdays need to be marked as off days.',
          icon: 'info',
          confirmButtonColor: '#10b981',
        })
        return
      }

      // Step 4: Confirm and show preview
      const confirmResult = await Swal.fire({
        title: 'Confirm Pattern',
        html: `
          <div class="text-left space-y-3">
            <p class="text-sm text-gray-700">
              <strong>${saturdaysToCreateAsOff.length}</strong> Saturdays will be marked as OFF days:
            </p>
            <div class="bg-gray-50 p-3 rounded max-h-48 overflow-y-auto text-sm">
              ${saturdaysToCreateAsOff
                .map((date, idx) => {
                  const dateObj = new Date(date)
                  const formatted = dateObj.toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })
                  return `<div class="flex justify-between py-1 border-b border-gray-200">
                  <span>${idx + 1}. ${formatted}</span>
                  <span class="text-red-600 font-medium">OFF</span>
                </div>`
                })
                .join('')}
            </div>
            <p class="text-xs text-gray-500 mt-2">
              <strong>${allSaturdays.length - saturdaysToCreateAsOff.length}</strong> Saturdays will remain as working days (ON).
            </p>
          </div>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Yes, Generate',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#8b5cf6',
        width: '600px',
      })

      if (!confirmResult.isConfirmed) return

      // Step 5: Create off days
      let created = 0
      let failed = 0

      for (const saturday of saturdaysToCreateAsOff) {
        try {
          const createResult = await createOffDay({
            date: saturday,
            reason: reason,
          })
          if (createResult.success) created++
          else failed++
        } catch {
          failed++
        }
      }

      await fetchOffDays()

      Swal.fire({
        title: 'Saturdays Generated!',
        html: `
          <div class="text-left space-y-2">
            <p>✅ Successfully created: <strong>${created}</strong> off days</p>
            ${failed > 0 ? `<p>❌ Failed: <strong>${failed}</strong> off days</p>` : ''}
            <div class="bg-blue-50 p-3 rounded mt-3 text-sm">
              <p class="font-semibold mb-1">Pattern Applied:</p>
              <p>First Saturday (${allSaturdays[0]}): <span class="font-medium">${firstSaturdayIsOff ? '🔴 OFF' : '🟢 ON'}</span></p>
              <p class="text-xs text-gray-600 mt-1">Alternating pattern continues throughout the range.</p>
            </div>
          </div>
        `,
        icon: created > 0 ? 'success' : 'warning',
        confirmButtonColor: '#10b981',
        width: '500px',
      })
    } catch (err) {
      console.error('Error generating Saturdays:', err)
      Swal.fire({
        title: 'Error',
        text: 'Failed to generate off Saturdays',
        icon: 'error',
        confirmButtonColor: '#ef4444',
      })
    }
  }

  const sendChartToAllEmployees = async (emailData: {
    subject: string
    message: string
    cc: string
    bcc: string
  }) => {
    if (!emailData.subject || !emailData.message) {
      Swal.fire({
        title: 'Error',
        text: 'Please fill in both subject and message',
        icon: 'error',
        confirmButtonColor: '#ef4444',
      })
      return
    }

    try {
      isSendingEmail.value = true

      // Show progress message
      Swal.fire({
        title: 'Sending Emails...',
        html: `
          <div class="text-center">
            <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p class="text-gray-600">Please wait while we send the calendar to all employees.</p>
            <p class="text-sm text-gray-500 mt-2">This may take a minute...</p>
          </div>
        `,
        allowOutsideClick: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading()
        },
      })

      // Prepare CC/BCC emails
      const ccEmails =
        ifCc.value && emailData.cc
          ? emailData.cc
              .split(',')
              .map((e: string) => e.trim())
              .filter((e: string) => e)
          : []
      const bccEmails =
        ifBcc.value && emailData.bcc
          ? emailData.bcc
              .split(',')
              .map((e: string) => e.trim())
              .filter((e: string) => e)
          : []

      // Send with extended timeout (120 seconds)
      const response = await api.post(
        '/off-days/send-chart-email',
        {
          subject: emailData.subject,
          message: emailData.message,
          offDays: offDays.value,
          cc: ccEmails,
          bcc: bccEmails,
        },
        {
          timeout: 120000, // 120 seconds timeout
        },
      )

      if (response.data.success) {
        const { sent, failed, total } = response.data.data
        Swal.fire({
          title: 'Emails Sent Successfully!',
          html: `
            <div class="text-left space-y-2">
              <p>✅ <strong>${sent}</strong> emails sent successfully</p>
              ${failed > 0 ? `<p>❌ <strong>${failed}</strong> emails failed</p>` : ''}
              <p class="text-sm text-gray-600 mt-3">Total employees: <strong>${total}</strong></p>
            </div>
          `,
          icon: 'success',
          confirmButtonColor: '#10b981',
          timer: 5000,
        })
        showChartModal.value = false
      }
    } catch (err: unknown) {
      console.error('Error sending email:', err)

      // Check if it's a timeout error
      const error = err as { code?: string; message?: string }
      if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
        // Timeout - but emails are still being sent in background
        Swal.fire({
          title: 'Email Sending in Progress',
          html: `
            <div class="text-center space-y-3">
              <div class="text-6xl mb-3">📧</div>
              <p class="text-lg font-semibold text-gray-800">Emails are being sent!</p>
              <p class="text-gray-600">The process is taking longer than expected, but don't worry - emails are still being delivered in the background.</p>
              <div class="bg-blue-50 p-4 rounded-lg mt-4 text-sm text-left">
                <p class="font-semibold text-blue-800 mb-2">What's happening:</p>
                <ul class="list-disc list-inside space-y-1 text-blue-700">
                  <li>Emails are being sent to all employees</li>
                  <li>This process continues even after this message</li>
                  <li>Employees will receive the calendar shortly</li>
                </ul>
              </div>
              <p class="text-sm text-gray-500 mt-3">You can close this window and continue working.</p>
            </div>
          `,
          icon: 'info',
          confirmButtonText: 'Got it!',
          confirmButtonColor: '#3b82f6',
          width: '600px',
        })
        showChartModal.value = false
      } else {
        // Other errors
        Swal.fire({
          title: 'Email Sending Started',
          html: `
            <div class="text-center">
              <p class="text-gray-700">The email sending process has been initiated.</p>
              <p class="text-sm text-gray-500 mt-2">Employees will receive the calendar shortly.</p>
            </div>
          `,
          icon: 'info',
          confirmButtonColor: '#3b82f6',
        })
        showChartModal.value = false
      }
    } finally {
      isSendingEmail.value = false
    }
  }

  const submitForm = async () => {
    try {
      let result
      if (isEditing.value) {
        result = await updateOffDay(editingId.value, formData.value)
      } else {
        result = await createOffDay(formData.value)
      }

      if (result.success) {
        closeModal()
        Swal.fire({
          title: 'Success!',
          text:
            result.message ||
            (isEditing.value ? 'Off day updated successfully!' : 'Off day created successfully!'),
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
          timer: 2000,
        })
        console.log('Success:', result.message)
        ifCc.value = false
        ifBcc.value = false
        emailData.value.cc = ''
        emailData.value.bcc = ''
      } else {
        Swal.fire({
          title: 'Error',
          text: result.message || 'Failed to save off day',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
        console.error('Error:', result.message)
      }
    } catch (err) {
      console.error('Form submission error:', err)
      const errorMessage =
        err instanceof Error && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
            'Failed to submit form'
          : 'Failed to submit form'
      Swal.fire({
        title: 'Error',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#ef4444',
      })
    }
  }

  const deleteOffDayConfirmation = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this off day? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
    })

    if (!result.isConfirmed) return

    try {
      const deleteResult = await deleteOffDay(id)
      if (deleteResult.success) {
        Swal.fire({
          title: 'Deleted!',
          text: 'Off day deleted successfully!',
          icon: 'success',
          confirmButtonText: 'OK',
          confirmButtonColor: '#10b981',
          timer: 2000,
        })
        console.log('Off day deleted successfully')
      } else {
        Swal.fire({
          title: 'Error',
          text: deleteResult.message || 'Failed to delete off day',
          icon: 'error',
          confirmButtonText: 'OK',
          confirmButtonColor: '#ef4444',
        })
        console.error('Error deleting off day:', deleteResult.message)
      }
    } catch (err) {
      console.error('Delete error:', err)
      const errorMessage =
        err instanceof Error && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message ||
            'Failed to delete off day'
          : 'Failed to delete off day'
      Swal.fire({
        title: 'Error',
        text: errorMessage,
        icon: 'error',
        confirmButtonText: 'OK',
        confirmButtonColor: '#ef4444',
      })
    }
  }
  return {
    offDays,
    isLoading,
    totalPages,
    currentPage,
    total,
    isSendingEmail,
    ifCc,
    ifBcc,
    showChartModal,
    showModal,
    isEditing,
    editingId,
    selectedWeekday,
    useDateRange,
    formData,
    emailData,
    pagination,
    paginationPageSize,
    paginationPageSizeSelector,
    fetchOffDays,
    createOffDay,
    updateOffDay,
    deleteOffDay,
    getOffDayById,
    fetchOffDaysByDateRange,
    generateOffSaturdays,
    sendChartToAllEmployees,
    submitForm,
    closeModal,
    deleteOffDayConfirmation,
  }
})
