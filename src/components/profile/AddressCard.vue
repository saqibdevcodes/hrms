<template>
  <div
    class="bg-white dark:bg-gray-900 border border-slate-200/80 dark:border-gray-800 rounded-md p-5 shadow-sm"
  >
    <!-- Card Content Header -->
    <div
      class="flex items-center justify-between border-b border-slate-100 dark:border-gray-800 pb-3 mb-4"
    >
      <div>
        <h3 class="text-base font-bold text-slate-900 dark:text-white">Address & Location</h3>
        <p class="text-xs text-slate-400 dark:text-gray-500">
          Your verified residential and location parameters.
        </p>
      </div>

      <button
        v-if="authStore.isHROrAdmin"
        @click="isProfileAddressModal = true"
        class="inline-flex items-center gap-2 bg-brand-600 text-white px-3 py-1 rounded-sm text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm disabled:opacity-50"
      >
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
          />
        </svg>
        <span>Edit Address</span>
      </button>
    </div>

    <!-- Data Grid Layout -->
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-2 gap-y-1">
      <div class="space-y-0.5 sm:col-span-2">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Personal Address
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200 leading-relaxed">
          {{ authStore.currentUser?.userD?.personalAddress || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          City
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200">
          {{ authStore.currentUser?.userD?.city || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          State/Province
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200">
          {{ authStore.currentUser?.userD?.state || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Postal Code
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200 font-mono tracking-wide">
          {{ authStore.currentUser?.userD?.zipCode || 'N/A' }}
        </p>
      </div>

      <div class="space-y-0.5">
        <p
          class="text-[11px] font-semibold tracking-wider text-slate-400 dark:text-gray-500 uppercase"
        >
          Country
        </p>
        <p class="text-sm font-medium text-slate-800 dark:text-gray-200">
          {{ authStore.currentUser?.userD?.country || 'N/A' }}
        </p>
      </div>
    </div>

    <!-- Redesigned Edit Address Modal -->
    <Modal v-if="isProfileAddressModal" @close="isProfileAddressModal = false">
      <template #body>
        <div
          class="relative w-full max-w-2xl mx-auto rounded-2xl bg-white dark:bg-gray-900 shadow-2xl border border-slate-100 dark:border-gray-800 p-6 flex flex-col max-h-[90vh]"
        >
          <!-- Modal Header Block -->
          <div
            class="flex items-start justify-between border-b border-slate-100 dark:border-gray-800 pb-4 mb-5"
          >
            <div>
              <h4 class="text-lg font-bold text-slate-900 dark:text-white">
                Edit Address Information
              </h4>
              <p class="text-xs text-slate-400 dark:text-gray-500 mt-0.5">
                Update your residential and location details.
              </p>
            </div>
            <button
              @click="isProfileAddressModal = false"
              class="inline-flex items-center justify-center p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-800 rounded-lg transition-colors cursor-pointer"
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

          <!-- Modal Interactive Input Elements Form -->
          <form @submit.prevent="saveAddress" class="flex flex-col flex-1 min-h-0">
            <div class="overflow-y-auto pr-1 space-y-4 max-h-[50vh] custom-scrollbar">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="sm:col-span-2">
                  <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300"
                    >Personal Address</label
                  >
                  <textarea
                    v-model="addressForm.personalAddress"
                    rows="3"
                    placeholder="Enter your complete home address..."
                    class="w-full rounded-xl border border-slate-200 dark:border-gray-800 bg-transparent px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 dark:focus:border-blue-500 transition-all placeholder:text-slate-400 resize-none"
                  ></textarea>
                </div>

                <div>
                  <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300"
                    >City</label
                  >
                  <input
                    v-model="addressForm.city"
                    type="text"
                    placeholder="e.g. Lahore"
                    class="w-full rounded-xl border border-slate-200 dark:border-gray-800 bg-transparent px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 dark:focus:border-blue-500 transition-all placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300"
                    >State/Province</label
                  >
                  <input
                    v-model="addressForm.state"
                    type="text"
                    placeholder="e.g. Punjab"
                    class="w-full rounded-xl border border-slate-200 dark:border-gray-800 bg-transparent px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 dark:focus:border-blue-500 transition-all placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300"
                    >Postal Code</label
                  >
                  <input
                    v-model="addressForm.zipCode"
                    type="text"
                    placeholder="e.g. 54000"
                    class="w-full rounded-xl border border-slate-200 dark:border-gray-800 bg-transparent px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 dark:focus:border-blue-500 transition-all placeholder:text-slate-400 font-mono"
                  />
                </div>

                <div>
                  <label class="mb-1 block text-xs font-semibold text-slate-700 dark:text-gray-300"
                    >Country</label
                  >
                  <input
                    v-model="addressForm.country"
                    type="text"
                    placeholder="e.g. Pakistan"
                    class="w-full rounded-xl border border-slate-200 dark:border-gray-800 bg-transparent px-3 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 dark:focus:border-blue-500 transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>
            </div>

            <!-- Footer Operations Trigger Row -->
            <div
              class="flex items-center justify-end gap-2.5 border-t border-slate-100 dark:border-gray-800 pt-4 mt-5"
            >
              <button
                @click="isProfileAddressModal = false"
                type="button"
                class="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-gray-300 hover:bg-slate-50 dark:hover:bg-gray-700/60 transition-colors cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="submit"
                :disabled="isSaving"
                class="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <svg
                  v-if="isSaving"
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
                <span>{{ isSaving ? 'Saving...' : 'Save Changes' }}</span>
              </button>
            </div>
          </form>
        </div>
      </template>
    </Modal>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import Modal from './Modal.vue'
import { useAuthStore } from '../../stores/authStore'
import api from '../../utils/axios'
import Swal from 'sweetalert2'

const authStore = useAuthStore()
const isProfileAddressModal = ref(false)
const isSaving = ref(false)

// Address form reactive data
const addressForm = ref({
  personalAddress: '',
  city: '',
  state: '',
  zipCode: '',
  country: '',
})

// Watch for user changes and update form
watch(
  () => authStore.currentUser,
  (user) => {
    if (user) {
      addressForm.value = {
        personalAddress: user.personalAddress || '',
        city: user.city || '',
        state: user.state || '',
        zipCode: user.zipCode || '',
        country: user.country || 'Pakistan',
      }
    }
  },
  { immediate: true },
)

// Save address function
const saveAddress = async () => {
  if (!authStore.currentUser) return

  isSaving.value = true
  try {
    // Call API to update address
    const response = await api.put('/auth/profile', addressForm.value)

    if (response.data.success) {
      // Update auth store with new data
      await authStore.fetchUserProfile()
      isProfileAddressModal.value = false

      await Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'Address updated successfully!',
        confirmButtonColor: '#4F46E5',
        timer: 2000,
      })
    }
  } catch (error: any) {
    console.error('Error updating address:', error)
    await Swal.fire({
      icon: 'error',
      title: 'Error',
      text: error.response?.data?.message || 'Failed to update address. Please try again.',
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
  white-space: nowrap;
  transition: background-color 0.2s;
}

.edit-button:hover {
  background-color: #4f46e5;
}
</style>
