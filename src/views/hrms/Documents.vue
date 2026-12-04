<template>
  <component
    :is="
      authStore.isSuperAdmin
        ? SuperAdminLayout
        : authStore.isAdmin || authStore.isHR
          ? AdminLayout
          : UserLayout
    "
  >
    <!-- Header Section -->
    <div
      class="p-6 border-b border-slate-100 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
    >
      <div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Policies</h1>
        <p class="text-sm text-slate-500 dark:text-gray-400 mt-1">
          Access, download, and review official company policies and resources.
        </p>
      </div>

      <!-- Add Document Button (Top Right Placement) -->
      <div v-if="authStore.isSuperAdmin || authStore.isAdmin || authStore.isHR">
        <button
          @click="docStore.openAddDocumentModal = true"
          class="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors shadow-sm gap-2 w-full sm:w-auto"
        >
          <PlusIcon class="w-4 h-4" />
          <span>Add Document</span>
        </button>
      </div>
    </div>

    <!-- Main Content Container -->
    <div class="p-6">
      <!-- Documents Grid Grid -->
      <div
        v-if="docStore.documents && docStore.documents.length"
        class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
      >
        <div
          v-for="value in docStore.documents"
          :key="value.id"
          class="bg-white dark:bg-gray-800 rounded-md border border-slate-200/80 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col justify-between overflow-hidden group"
        >
          <!-- Card Body -->
          <div class="p-5 flex items-start gap-4">
            <!-- File Icon Context Wrapper -->
            <div
              class="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg shrink-0"
            >
              <FileTextIcon class="w-6 h-6" />
            </div>

            <div class="space-y-1 min-w-0 flex-1">
              <h2
                class="text-base font-semibold text-slate-900 dark:text-white truncate"
                :title="value.name"
              >
                {{ value.name }}
              </h2>
              <p class="text-sm text-slate-500 dark:text-gray-400 line-clamp-2 min-h-[40px]">
                {{ value.description || 'No description provided.' }}
              </p>
            </div>
          </div>

          <!-- Card Actions Footer -->
          <div
            class="px-5 py-3.5 bg-slate-50 dark:bg-gray-800/50 border-t border-slate-100 dark:border-gray-700/60 flex items-center justify-between gap-2"
          >
            <!-- Main Actions Component Group -->
            <div class="flex items-center gap-1.5">
              <button
                class="inline-flex items-center justify-center text-slate-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-200/60 dark:hover:bg-gray-700 p-2 rounded-lg transition-colors"
                title="Download Document"
                @click="docStore.handleDownload(value.id)"
              >
                <DownloadIcon class="w-4 h-4" />
              </button>

              <button
                class="inline-flex items-center justify-center text-slate-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-200/60 dark:hover:bg-gray-700 p-2 rounded-lg transition-colors"
                title="View Online"
                @click="docStore.viewOnline(value.file)"
              >
                <Eye class="w-4 h-4" />
              </button>

              <button
                class="inline-flex items-center justify-center text-slate-600 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-200/60 dark:hover:bg-gray-700 p-2 rounded-lg transition-colors"
                title="Copy Link"
                @click="docStore.copyLink(value.file)"
              >
                <Copy class="w-4 h-4" />
              </button>
            </div>

            <!-- Danger Context Group -->
            <div v-if="authStore.isAdmin || authStore.isHR">
              <button
                class="inline-flex items-center justify-center text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 p-2 rounded-lg transition-colors"
                title="Delete Document"
                @click="docStore.deleteDocument(value.id)"
              >
                <Trash class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Refined Empty State Section -->
      <div
        v-else
        class="flex flex-col items-center justify-center py-16 px-4 text-center max-w-sm mx-auto"
      >
        <div
          class="p-4 bg-slate-100 dark:bg-gray-800 rounded-full text-slate-400 dark:text-gray-500 mb-4"
        >
          <FolderOpenIcon class="w-8 h-8" />
        </div>
        <h3 class="text-base font-semibold text-slate-900 dark:text-white">No documents found</h3>
        <p class="text-sm text-slate-500 dark:text-gray-400 mt-1 mb-6">
          There are currently no files uploaded to this repository.
        </p>
        <button
          v-if="authStore.isSuperAdmin || authStore.isAdmin || authStore.isHR"
          @click="docStore.openAddDocumentModal = true"
          class="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
        >
          <PlusIcon class="w-4 h-4" />
          <span>Upload your first document</span>
        </button>
      </div>
    </div>
  </component>

  <DocAddModal
    v-if="docStore.openAddDocumentModal"
    @close="docStore.openAddDocumentModal = false"
  />
</template>

<script setup lang="ts">
import { useAuthStore } from '../../stores/authStore'
import SuperAdminLayout from '@/components/layout/SuperAdminLayout.vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import UserLayout from '@/components/layout/UserLayout.vue'
import {
  DownloadIcon,
  PlusIcon,
  Trash,
  Copy,
  Eye,
  FileTextIcon,
  FolderOpenIcon,
} from 'lucide-vue-next'
import { useDocumentManagementStore } from '../../stores/documentManagement'
import DocAddModal from '@/components/modals/docAddModal.vue'
import { onMounted } from 'vue'

const authStore = useAuthStore()
const docStore = useDocumentManagementStore()

onMounted(() => {
  docStore.fetchDocuments()
})
</script>
<style scoped></style>
