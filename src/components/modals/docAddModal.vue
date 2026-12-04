<template>
  <div
    class="fixed inset-0 flex items-center justify-center overflow-y-auto p-4 z-50"
    role="dialog"
    aria-modal="true"
  >
    <!-- Overlay -->
    <div class="fixed inset-0 bg-gray-400/40 backdrop-blur-sm" @click="$emit('close')"></div>

    <!-- Modal -->
    <form
      @submit.prevent="handleSubmit"
      class="relative max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg z-50"
    >
      <h1 class="text-2xl font-bold text-gray-900 dark:text-white mb-4">Add Document</h1>
      <FormInfoNote guide="document" class="mb-4" />

      <!-- Name -->
      <div class="mb-4">
        <label for="name" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Name
        </label>
        <input
          v-model="form.name"
          type="text"
          id="name"
          required
          class="w-full mt-1 p-2 rounded-md border border-gray-300 dark:border-gray-700"
        />
      </div>

      <!-- Description -->
      <div class="mb-4">
        <label for="description" class="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Description
        </label>
        <textarea
          v-model="form.description"
          id="description"
          rows="3"
          class="w-full mt-1 p-2 rounded-md border border-gray-300 dark:border-gray-700"
        ></textarea>
      </div>

      <!-- File Upload -->
      <div class="mb-4">
        <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
          Upload Document
        </label>

        <input
          type="file"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          @change="handleFile"
          class="mt-1 block w-full text-sm text-gray-500 bg-gray-50 rounded-lg border border-gray-300 cursor-pointer dark:text-gray-400 focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400"
        />
      </div>

      <!-- Actions -->
      <div class="flex justify-end gap-2">
        <button
          type="button"
          @click="$emit('close')"
          class="px-4 py-2 rounded-lg text-sm bg-gray-200 dark:bg-gray-700"
        >
          Cancel
        </button>

        <button
          type="submit"
          class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
        >
          Add Document
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { reactive } from 'vue'
import { useDocumentManagementStore } from '@/stores/documentManagement'

const docsStore = useDocumentManagementStore()

const form = reactive({
  name: '',
  description: '',
  file: null as File | null,
})

const handleFile = (e: Event) => {
  const target = e.target as HTMLInputElement
  form.file = target.files?.[0] || null
  console.log(form.file)
}

const handleSubmit = () => {
  console.log('Form:', form)
  // emit or API call here
  //@ts-expect-error
  docsStore.addDocument(form)
}
</script>
