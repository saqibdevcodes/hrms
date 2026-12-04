<template>
   <component :is="authStore.isHR || authStore.isAdmin || authStore.isSuperAdmin ? AdminLayout : UserLayout">
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
      <div>
        <div class="flex items-center gap-2">
          <button @click="$router.push('/events')" class="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
            &larr; Back to Event Management
          </button>
        </div>
        <h1 class="text-2xl font-bold text-slate-900 dark:text-white mt-1">
          ⚙️ Event Masters Management
        </h1>
        <p class="text-xs text-slate-500 mt-1">Configuration for Event Types, Venues, and Hierarchical Requirements.</p>
      </div>

      <span class="px-3 py-1 bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 font-bold text-xs rounded-lg uppercase tracking-wider">
         Control
      </span>
    </div>

    <!-- Tab Selection Buttons -->
    <div class="flex border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-t-xl px-6">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        @click="activeTab = tab.id"
        class="py-4 px-6 border-b-2 font-bold text-xs transition-colors"
        :class="
          activeTab === tab.id
            ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
            : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
        "
      >
        {{ tab.name }}
      </button>
    </div>

    <!-- TAB 1: PREDEFINED EVENT TYPES MASTER -->
    <div v-if="activeTab === 'types'" class="bg-white dark:bg-slate-900 p-6 rounded-b-xl border border-slate-200 dark:border-slate-800 space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-base font-bold text-slate-900 dark:text-white">Predefined Event Types</h2>
        <button
          @click="openCreateTypeModal"
          class="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs"
        >
          + Add Event Type
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="typeItem in eventTypes"
          :key="typeItem.id"
          class="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between"
        >
          <div>
            <h3 class="text-sm font-bold text-slate-900 dark:text-white">{{ typeItem.name }}</h3>
            <p class="text-xs text-slate-500">{{ typeItem.description || 'No description' }}</p>
          </div>

          <div class="flex items-center gap-2">
            <button @click="deleteType(typeItem.id)" class="text-rose-500 hover:text-rose-700 text-xs font-bold">
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: PREDEFINED VENUES MASTER -->
    <div v-if="activeTab === 'venues'" class="bg-white dark:bg-slate-900 p-6 rounded-b-xl border border-slate-200 dark:border-slate-800 space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-base font-bold text-slate-900 dark:text-white">Predefined Venues</h2>
        <button
          @click="openCreateVenueModal"
          class="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs"
        >
          + Add Venue
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="venue in venues"
          :key="venue.id"
          class="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl space-y-2"
        >
          <div class="flex items-center justify-between">
            <h3 class="text-sm font-bold text-slate-900 dark:text-white">{{ venue.name }}</h3>
            <span v-if="venue.capacity" class="text-[10px] font-bold px-2 py-0.5 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 rounded">
              Cap: {{ venue.capacity }}
            </span>
          </div>

          <p class="text-xs text-slate-500" v-if="venue.address">{{ venue.address }}</p>

          <div class="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700/50">
            <button @click="deleteVenue(venue.id)" class="text-rose-500 hover:text-rose-700 text-xs font-bold">
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 3: HIERARCHICAL REQUIREMENTS MASTER -->
    <div v-if="activeTab === 'requirements'" class="bg-white dark:bg-slate-900 p-6 rounded-b-xl border border-slate-200 dark:border-slate-800 space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-base font-bold text-slate-900 dark:text-white">Hierarchical Requirements Master Tree</h2>
          <p class="text-xs text-slate-500">Manage parent categories (e.g. Internet, IT Equipment) and child options (e.g. 10 MB, Projector).</p>
        </div>
        <button
          @click="openCreateReqModal(null)"
          class="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs"
        >
          + Add Parent Category
        </button>
      </div>

      <div class="space-y-4">
        <div
          v-for="parent in requirementsTree"
          :key="parent.id"
          class="p-4 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="text-base">📁</span>
              <h3 class="text-sm font-bold text-slate-900 dark:text-white">{{ parent.name }}</h3>
              <span class="text-[10px] font-bold px-2 py-0.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded">
                Parent Category
              </span>
            </div>

            <div class="flex items-center gap-2">
              <button
                @click="openCreateReqModal(parent.id)"
                class="px-2.5 py-1 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300 rounded text-xs font-bold hover:bg-indigo-200"
              >
                + Add Child Option
              </button>
              <button @click="deleteReq(parent.id)" class="text-rose-500 hover:text-rose-700 text-xs font-bold">
                Delete
              </button>
            </div>
          </div>

          <!-- Children Sub-Items Hierarchy -->
          <div v-if="parent.children && parent.children.length" class="pl-6 space-y-2 border-l-2 border-indigo-200 dark:border-indigo-800 ml-2">
            <div
              v-for="child in parent.children"
              :key="child.id"
              class="p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg flex items-center justify-between"
            >
              <div class="flex items-center gap-2">
                <span class="text-xs text-indigo-500 font-bold">&bull;</span>
                <span class="text-xs font-bold text-slate-800 dark:text-slate-200">{{ child.name }}</span>
              </div>

              <button @click="deleteReq(child.id)" class="text-rose-500 hover:text-rose-700 text-[11px] font-bold">
                Remove
              </button>
            </div>
          </div>
          <div v-else class="text-xs text-slate-400 italic pl-6">No child options added yet.</div>
        </div>
      </div>
    </div>

    <!-- Generic Simple Add Master Modal -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div class="max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 max-w-md w-full space-y-4 shadow-xl">
        <h3 class="text-lg font-bold text-slate-900 dark:text-white">{{ modalTitle }}</h3>
        <FormInfoNote :guide="modalType === 'type' ? 'eventType' : modalType === 'venue' ? 'venue' : parentReqId ? 'requirementOption' : 'requirementCategory'" />

        <div class="space-y-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Name *</label>
            <input v-model="modalForm.name" type="text" class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium" />
          </div>

          <div v-if="modalType === 'venue'">
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Capacity</label>
            <input v-model="modalForm.capacity" type="number" class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium" />
          </div>

          <div v-if="modalType === 'venue'">
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">Address</label>
            <input v-model="modalForm.address" type="text" class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium" />
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button @click="showModal = false" class="px-4 py-2 bg-slate-200 dark:bg-slate-800 rounded text-xs font-bold">Cancel</button>
          <button @click="submitModal" class="px-4 py-2 bg-indigo-600 text-white rounded text-xs font-bold">Save Master</button>
        </div>
      </div>
    </div>
  </div>
 </component>
</template>

<script setup lang="ts">
import FormInfoNote from '@/components/common/FormInfoNote.vue'
import { ref, reactive, onMounted } from 'vue'
import { eventService } from '@/services/eventService'
import AdminLayout from '../../components/layout/AdminLayout.vue'
import UserLayout from '../../components/layout/UserLayout.vue'
import { useAuthStore } from '@/stores'

const authStore = useAuthStore()

const activeTab = ref('types')
const tabs = [
  { id: 'types', name: 'Event Types Master' },
  { id: 'venues', name: 'Venues Master' },
  { id: 'requirements', name: 'Hierarchical Requirements' },
]

const eventTypes = ref<any[]>([])
const venues = ref<any[]>([])
const requirementsTree = ref<any[]>([])

const showModal = ref(false)
const modalType = ref<'type' | 'venue' | 'req'>('type')
const modalTitle = ref('')
const parentReqId = ref<string | null>(null)

const modalForm = reactive({
  name: '',
  description: '',
  address: '',
  capacity: undefined as number | undefined,
})

const loadAll = async () => {
  const [tRes, vRes, rRes] = await Promise.all([
    eventService.getEventTypes(false),
    eventService.getVenues(false),
    eventService.getRequirementsTree(false),
  ])
  if (tRes.success) eventTypes.value = tRes.data
  if (vRes.success) venues.value = vRes.data
  if (rRes.success) requirementsTree.value = rRes.data
}

onMounted(loadAll)

const openCreateTypeModal = () => {
  modalType.value = 'type'
  modalTitle.value = 'Add Predefined Event Type'
  modalForm.name = ''
  showModal.value = true
}

const openCreateVenueModal = () => {
  modalType.value = 'venue'
  modalTitle.value = 'Add Predefined Venue'
  modalForm.name = ''
  modalForm.address = ''
  modalForm.capacity = undefined
  showModal.value = true
}

const openCreateReqModal = (parentId: string | null) => {
  modalType.value = 'req'
  parentReqId.value = parentId
  modalTitle.value = parentId ? 'Add Child Requirement Option' : 'Add Parent Requirement Category'
  modalForm.name = ''
  showModal.value = true
}

const submitModal = async () => {
  if (!modalForm.name.trim()) return
  try {
    if (modalType.value === 'type') {
      await eventService.createEventType({ name: modalForm.name })
    } else if (modalType.value === 'venue') {
      await eventService.createVenue({ name: modalForm.name, address: modalForm.address, capacity: modalForm.capacity })
    } else if (modalType.value === 'req') {
      await eventService.createRequirement({ name: modalForm.name, parentId: parentReqId.value })
    }
    showModal.value = false
    await loadAll()
  } catch (err: any) {
    alert(err.message || 'Error creating master')
  }
}

const deleteType = async (id: string) => {
  if (confirm('Delete this event type?')) {
    await eventService.deleteEventType(id)
    await loadAll()
  }
}

const deleteVenue = async (id: string) => {
  if (confirm('Delete this venue?')) {
    await eventService.deleteVenue(id)
    await loadAll()
  }
}

const deleteReq = async (id: string) => {
  if (confirm('Delete this requirement?')) {
    await eventService.deleteRequirement(id)
    await loadAll()
  }
}
</script>
