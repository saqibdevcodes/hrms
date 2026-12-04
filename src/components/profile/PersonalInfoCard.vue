<template>
  <div
    class="bg-white dark:bg-gray-900 border border-slate-200/80 dark:border-gray-800 rounded-md p-5 shadow-sm"
  >
    <div
      class="flex items-center justify-between border-b border-slate-100 dark:border-gray-800 pb-3 mb-4"
    >
      <div>
        <h3 class="text-base font-bold text-slate-900 dark:text-white">Personal Information</h3>
        <p class="text-xs text-slate-400 dark:text-gray-500">
          Your profile metrics and corporate credentials.
        </p>
      </div>

      <button
        class="inline-flex items-center gap-2 bg-brand-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
        @click="isProfileInfoModal = true"
      >
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
        <span>Edit Details</span>
      </button>
    </div>

    <!-- Data Overview Grid Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-x-2 gap-y-1">
      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          First Name
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200">
          {{ authStore.currentUser?.employee?.firstName || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Last Name
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200">
          {{ authStore.currentUser?.employee?.lastName || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Email address
        </p>
        <p
          class="text-sm font-medium text-slate-800 dark:text-gray-200 truncate"
          :title="authStore.currentUser?.email"
        >
          {{ authStore.currentUser?.email || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Official Mobile
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200 font-mono">
          {{ authStore.currentUser?.userD?.officialMobile || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Personal Mobile
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200 font-mono">
          {{ authStore.currentUser?.userD?.personalMobile || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Personal Email
        </p>
        <p
          class="text-sm font-medium text-slate-800 dark:text-gray-200 truncate"
          :title="authStore.currentUser?.userD?.personalEmail"
        >
          {{ authStore.currentUser?.userD?.personalEmail || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Employee ID
        </p>
        <p class="text-sm font-bold text-slate-800 dark:text-gray-200 font-mono tracking-wide">
          {{ authStore.currentUser?.userD?.employeeId || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Role
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200">
          {{ authStore.getUserRoleDisplay }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Department
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200">
          {{ authStore.currentUser?.userD?.department || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Position
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200">
          {{ authStore.currentUser?.userD?.position || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Date of Birth
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200">
          {{ formatDate(authStore.currentUser?.userD?.dateOfBirth) || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          CNIC
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200 font-mono tracking-wide">
          {{ authStore.currentUser?.userD?.cnic || 'N/A' }}
        </p>
      </div>
    </div>

    <!-- Redesigned Minimal Modal -->
    <Modal v-if="isProfileInfoModal" @close="isProfileInfoModal = false">
      <template #body>
        <div
          class="relative w-full max-w-xl mx-auto rounded-md bg-white dark:bg-gray-900 shadow-2xl border border-slate-100 dark:border-gray-800 p-3 flex flex-col max-h-[90vh]"
        >
          <!-- Modal Header -->
          <div
            class="flex items-start justify-between border-b border-slate-100 dark:border-gray-800 pb-4 mb-5"
          >
            <div>
              <h4 class="text-lg font-bold text-slate-900 dark:text-white">
                Edit Personal Information
              </h4>
              <p class="text-xs text-slate-400 dark:text-gray-500 mt-0.5">
                Update your personal documentation records below.
              </p>
            </div>
            <button
              @click="isProfileInfoModal = false"
              class="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-800 rounded-md transition-colors cursor-pointer"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- Input Fields Body Form Container -->
          <form @submit.prevent="saveProfile" class="flex flex-col flex-1 min-h-0">
            <div class="overflow-y-auto pr-1 space-y-4 max-h-[50vh] custom-scrollbar">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300"
                    >First Name</label
                  >
                  <input
                    v-model="personalForm.firstName"
                    type="text"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  />
                </div>

                <div>
                  <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300"
                    >Last Name</label
                  >
                  <input
                    v-model="personalForm.lastName"
                    type="text"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  />
                </div>

                <div>
                  <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300"
                    >Date of Birth</label
                  >
                  <input
                    v-model="personalForm.dateOfBirth"
                    type="date"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  />
                </div>

                <div>
                  <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300"
                    >Personal Phone Number</label
                  >
                  <input
                    v-model="personalForm.personalPhoneNumber"
                    type="tel"
                    @input="formatPhoneNumber($event, 'personalPhoneNumber')"
                    maxlength="11"
                    placeholder="03xx-xxxxxxx"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  />
                </div>

                <div>
                  <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300"
                    >Official Phone Number</label
                  >
                  <input
                    v-model="personalForm.officialPhoneNumber"
                    type="tel"
                    @input="formatPhoneNumber($event, 'officialPhoneNumber')"
                    maxlength="11"
                    placeholder="03xx-xxxxxxx"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  />
                </div>

                <div>
                  <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300"
                    >Personal Email</label
                  >
                  <input
                    v-model="personalForm.personalEmail"
                    type="email"
                    placeholder="name@personal.com"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  />
                </div>

                <div class="sm:col-span-2">
                  <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300"
                    >Official Email</label
                  >
                  <input
                    v-model="personalForm.officialEmail"
                    type="email"
                    placeholder="name@company.com"
                    class="w-full px-2 py-1 text-sm bg-white border rounded-sm focus:outline-none focus:ring-2 transition-all shadow-sm"
                  />
                </div>
              </div>
            </div>

            <!-- Footer Forms Actions Group Row -->
            <div class="flex items-center justify-end gap-2.5 mt-5">
              <button
                @click="isProfileInfoModal = false"
                type="button"
                class="inline-flex items-center gap-2 bg-rose-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-rose-700 transition-colors shadow-sm disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                :disabled="isSaving || otpVerification.isSending"
                class="inline-flex items-center gap-2 bg-brand-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <svg
                  v-if="isSaving || otpVerification.isSending"
                  class="animate-spin h-4 w-4 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    class="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                  ></circle>
                  <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                <span v-if="otpVerification.isSending">Sending OTP...</span>
                <span v-else-if="isSaving">Saving...</span>
                <span v-else>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      </template>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import Modal from './Modal.vue'
import { useAuthStore } from '../../stores/authStore'
import api from '../../utils/axios'
import Swal from 'sweetalert2'

const authStore = useAuthStore()
const isProfileInfoModal = ref(false)
const isSaving = ref(false)

// Personal form reactive data
const personalForm = ref({
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  personalPhoneNumber: '',
  officialPhoneNumber: '',
  personalEmail: '',
  officialEmail: '',
  cnic: '',
  personalAddress: '',
})

// Original email values to detect changes
const originalEmails = ref({
  personalEmail: '',
  officialEmail: '',
})

// OTP verification state
const otpVerification = ref({
  isVerifying: false,
  emailType: '' as 'personal' | 'official' | '',
  emailValue: '',
  otp: '',
  isSending: false,
  otpSent: false,
})

// Watch for user changes and update form
watch(
  () => authStore.currentUser,
  (user) => {
    console.log('user', user)
    if (user) {
      personalForm.value = {
        firstName: user.employee?.firstName || '',
        lastName: user.employee?.lastName || '',
        dateOfBirth: user.userD?.dateOfBirth
          ? new Date(user.userD.dateOfBirth).toISOString().split('T')[0]
          : '',
        personalPhoneNumber: user.userD?.personalMobile || '',
        officialPhoneNumber: user.userD?.officialMobile || '',
        personalEmail: user.userD?.personalEmail || '',
        officialEmail: user.userD?.officialEmail || user.email || '',
        cnic: user.userD?.cnic || '',
        personalAddress: user.userD?.personalAddress || '',
      }
      // Store original email values
      originalEmails.value = {
        personalEmail: user.userD?.personalEmail || '',
        officialEmail: user.userD?.officialEmail || user.email || '',
      }
    }
  },
  { immediate: true },
)

// Check if email has changed
const hasEmailChanged = computed(() => {
  return (
    personalForm.value.personalEmail !== originalEmails.value.personalEmail ||
    personalForm.value.officialEmail !== originalEmails.value.officialEmail
  )
})

// Format phone number
const formatPhoneNumber = (event: Event, field: string) => {
  const input = event.target as HTMLInputElement
  let value = input.value.replace(/\D/g, '') // Remove non-digits

  if (value.length > 11) {
    value = value.substring(0, 11)
  }

  personalForm.value[field as keyof typeof personalForm.value] = value
}

// Format date for display
const formatDate = (dateString: string) => {
  if (!dateString) return null
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

// Send OTP to email
const sendOTP = async (emailType: 'personal' | 'official', email: string) => {
  // Show loading modal
  Swal.fire({
    title: 'Sending OTP...',
    html: `<div style="text-align: center;">
      <div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem; border-width: 0.3rem;">
        <span class="sr-only">Loading...</span>
      </div>
      <p style="margin-top: 20px; color: #666;">Sending verification code to <strong>${email}</strong></p>
    </div>`,
    allowOutsideClick: false,
    showConfirmButton: false,
    didOpen: () => {
      Swal.showLoading()
    },
  })

  otpVerification.value.isSending = true
  try {
    const response = await api.post(
      '/auth/send-email-otp',
      {
        email: email,
        emailType: emailType,
      },
      {
        timeout: 60000, // 60 seconds timeout for email sending
      },
    )

    if (response.data.success) {
      otpVerification.value = {
        isVerifying: true,
        emailType: emailType,
        emailValue: email,
        otp: '',
        isSending: false,
        otpSent: true,
      }

      // Close loading and show brief success
      Swal.close()

      // Show toast notification instead of modal
      const Toast = Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
      })

      Toast.fire({
        icon: 'success',
        title: 'OTP Sent!',
        text: `Code sent to ${email}`,
      })
    }
  } catch (error: any) {
    console.error('Error sending OTP:', error)
    otpVerification.value.isSending = false

    // Better error handling
    let errorMessage = 'Failed to send OTP. Please try again.'
    if (error.code === 'ECONNABORTED') {
      errorMessage = 'Request timed out. Please check your internet connection and try again.'
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message
    } else if (error.message) {
      errorMessage = error.message
    }

    await Swal.fire({
      icon: 'error',
      title: 'Failed to Send OTP',
      text: errorMessage,
      confirmButtonColor: '#4F46E5',
    })
  }
}

// Verify OTP
const verifyOTP = async () => {
  try {
    const response = await api.post(
      '/auth/verify-email-otp',
      {
        email: otpVerification.value.emailValue,
        otp: otpVerification.value.otp,
        emailType: otpVerification.value.emailType,
      },
      {
        timeout: 30000, // 30 seconds timeout
      },
    )

    if (response.data.success) {
      return true
    }
    return false
  } catch (error: any) {
    console.error('Error verifying OTP:', error)

    let errorMessage = 'OTP verification failed. Please try again.'
    if (error.code === 'ECONNABORTED') {
      errorMessage = 'Request timed out. Please try again.'
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message
    }

    await Swal.fire({
      icon: 'error',
      title: 'Invalid OTP',
      text: errorMessage,
      confirmButtonColor: '#4F46E5',
    })
    return false
  }
}

// Save profile function
const saveProfile = async () => {
  if (!authStore.currentUser) return

  // Check if email has changed
  if (hasEmailChanged.value) {
    // Determine which email changed
    let changedEmailType: 'personal' | 'official' | '' = ''
    let changedEmail = ''

    if (personalForm.value.personalEmail !== originalEmails.value.personalEmail) {
      changedEmailType = 'personal'
      changedEmail = personalForm.value.personalEmail
    } else if (personalForm.value.officialEmail !== originalEmails.value.officialEmail) {
      changedEmailType = 'official'
      changedEmail = personalForm.value.officialEmail
    }

    if (changedEmailType && changedEmail) {
      // If OTP not yet sent or verified
      if (!otpVerification.value.otpSent) {
        // Send OTP
        await sendOTP(changedEmailType, changedEmail)
        // Don't return - continue to show OTP modal
      }

      // If OTP sent, show verification modal
      if (otpVerification.value.isVerifying && otpVerification.value.otp === '') {
        const { value: otp } = await Swal.fire({
          title: '🔐 Email Verification',
          html: `
            <div style="text-align: center;">
              <p style="margin-bottom: 20px; color: #666; font-size: 14px;">
                Enter the 6-digit verification code sent to
              </p>
              <p style="font-weight: bold; color: #4F46E5; margin-bottom: 20px; font-size: 16px;">
                ${changedEmail}
              </p>
              <input 
                id="otp-input" 
                class="swal2-input" 
                type="text" 
                maxlength="6" 
                placeholder="000000" 
                inputmode="numeric"
                pattern="[0-9]*"
                style="text-align: center; font-size: 32px; letter-spacing: 12px; width: 300px; font-weight: bold; font-family: 'Courier New', monospace; padding: 15px; border: 2px solid #e0e0e0; border-radius: 8px;"
                autocomplete="off"
                autofocus
              >
              <p style="margin-top: 15px; font-size: 12px; color: #999;">
                ⏱️ Code expires in 10 minutes
              </p>
              <button 
                id="resend-otp" 
                type="button" 
                style="margin-top: 15px; background: none; border: none; color: #4F46E5; text-decoration: underline; cursor: pointer; font-size: 13px;"
                onclick="this.disabled=true; this.innerText='Sending...'"
              >
                Didn't receive code? Resend
              </button>
            </div>
          `,
          confirmButtonText: 'Verify & Save',
          showCancelButton: true,
          cancelButtonText: 'Cancel',
          confirmButtonColor: '#4F46E5',
          cancelButtonColor: '#6c757d',
          width: '500px',
          didOpen: () => {
            const otpInput = document.getElementById('otp-input') as HTMLInputElement
            const resendBtn = document.getElementById('resend-otp')

            // Auto-focus input
            if (otpInput) {
              otpInput.focus()

              // Only allow numbers
              otpInput.addEventListener('input', (e) => {
                const target = e.target as HTMLInputElement
                target.value = target.value.replace(/[^0-9]/g, '')
              })

              // Auto-submit when 6 digits entered
              otpInput.addEventListener('input', (e) => {
                const target = e.target as HTMLInputElement
                if (target.value.length === 6) {
                  // Small delay for better UX
                  setTimeout(() => {
                    Swal.clickConfirm()
                  }, 300)
                }
              })
            }

            // Handle resend button
            if (resendBtn) {
              resendBtn.addEventListener('click', async () => {
                await sendOTP(changedEmailType as 'personal' | 'official', changedEmail)
              })
            }
          },
          preConfirm: () => {
            const otpInput = document.getElementById('otp-input') as HTMLInputElement
            if (!otpInput || !otpInput.value) {
              Swal.showValidationMessage('❌ Please enter the verification code')
              return false
            }
            if (otpInput.value.length !== 6) {
              Swal.showValidationMessage('❌ Code must be 6 digits')
              return false
            }
            if (!/^\d+$/.test(otpInput.value)) {
              Swal.showValidationMessage('❌ Code must contain only numbers')
              return false
            }
            return otpInput.value
          },
        })

        if (!otp) {
          // User cancelled
          otpVerification.value = {
            isVerifying: false,
            emailType: '',
            emailValue: '',
            otp: '',
            isSending: false,
            otpSent: false,
          }
          return
        }

        otpVerification.value.otp = otp

        // Show verifying modal
        Swal.fire({
          title: 'Verifying...',
          html: '<div style="text-align: center;"><div class="spinner-border text-primary" role="status" style="width: 3rem; height: 3rem;"></div><p style="margin-top: 20px;">Verifying your code...</p></div>',
          allowOutsideClick: false,
          showConfirmButton: false,
          didOpen: () => {
            Swal.showLoading()
          },
        })

        // Verify OTP
        const isValid = await verifyOTP()
        if (!isValid) {
          otpVerification.value.otp = ''
          // Recursively show OTP input again
          Swal.close()
          return await saveProfile()
        }

        Swal.close()
      }
    }
  }

  // Proceed with saving
  isSaving.value = true
  try {
    // Prepare update data with proper date format
    const updateData = {
      ...personalForm.value,
      // Convert dateOfBirth to ISO-8601 format if present
      dateOfBirth: personalForm.value.dateOfBirth
        ? new Date(personalForm.value.dateOfBirth).toISOString()
        : undefined,
      emailOtp: hasEmailChanged.value ? otpVerification.value.otp : undefined,
      emailType: hasEmailChanged.value ? otpVerification.value.emailType : undefined,
    }

    // Call API to update profile
    const response = await api.put('/auth/profile', updateData, {
      timeout: 30000, // 30 seconds timeout
    })

    if (response.data.success) {
      // Reset OTP verification state
      otpVerification.value = {
        isVerifying: false,
        emailType: '',
        emailValue: '',
        otp: '',
        isSending: false,
        otpSent: false,
      }

      // Update auth store with new data
      await authStore.fetchUserProfile()
      isProfileInfoModal.value = false

      await Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Personal information updated successfully!',
        confirmButtonColor: '#4F46E5',
        timer: 2000,
      })
    }
  } catch (error: any) {
    console.error('Error updating profile:', error)

    let errorMessage = 'Failed to update personal information. Please try again.'
    if (error.code === 'ECONNABORTED') {
      errorMessage = 'Request timed out. Please try again.'
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message
    }

    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text: errorMessage,
      confirmButtonColor: '#4F46E5',
    })
  } finally {
    isSaving.value = false
  }
}
</script>

<style scoped>
.edit-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  border-radius: 0.5rem;
  background-color: #6366f1;
  padding: 0.625rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: white;
  transition: background-color 0.2s;
}

.edit-button:hover {
  background-color: #4f46e5;
}
</style>
