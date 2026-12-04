import api from '@/utils/axios'
import { defineStore } from 'pinia'
import { useToast } from 'primevue/usetoast'
import Swal from 'sweetalert2'

export interface addDoc {
  name: string
  description: string
  file: string
}

export interface Document {
  id: string
  name: string
  description: string
  file: string
  createdAt: string
  updatedAt: string
}

export const useDocumentManagementStore = defineStore('documentManagement', {
  state: () => ({
    documents: [] as Document[],
    isLoading: false,
    toast: useToast(),
    openAddDocumentModal: false,
  }),
  actions: {
    async fetchDocuments() {
      this.isLoading = true
      const response = await api.get('/documents')
      if (response.status === 200) {
        console.log(response)
        this.documents = response.data.data
      }
      this.isLoading = false
    },
    async addDocument(document: addDoc) {
      const formData = new FormData()

      formData.append('name', document.name)
      formData.append('description', document.description)

      if (document.file) {
        formData.append('file', document.file)
      }

      const response = await api.post('/documents', formData)

      if (response.status === 201 || response.status === 200) {
        this.documents.push(response.data.data)
        this.toast.add({
          severity: 'Success',
          summary: 'Document Added',
          detail: 'Document added successfully',
          life: 3000,
        })
        this.openAddDocumentModal = false
      }
    },
    async deleteDocument(id: string) {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'Do you want to delete this document? This action cannot be undone.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#ef4444',
        cancelButtonColor: '#6b7280',
      })

      if (!result.isConfirmed) return
      const response = await api.delete(`/documents/${id}`)
      if (response.status === 200) {
        this.documents = this.documents.filter((document) => document.id !== id)
        this.toast.add({
          severity: 'Success',
          summary: 'Document Deleted',
          detail: 'Document deleted successfully',
          life: 3000,
        })
      }
    },
    async handleDownload(docId: string) {
      this.toast.add({
        severity: 'Info',
        summary: 'Download Started',
        detail: 'Your document download has started.',
        life: 3000,
      })

      try {
        const response = await api.get(`/documents/download/${docId}`, {
          responseType: 'blob',
        })

        const blob = new Blob([response.data], {
          type: response.data.type,
        })

        // ✅ get extension from MIME type
        let extension = 'file'

        if (blob.type.includes('word')) {
          extension = 'docx'
        } else if (blob.type.includes('pdf')) {
          extension = 'pdf'
        }

        const fileName = `document-${docId}.${extension}`

        const url = window.URL.createObjectURL(blob)

        const link = document.createElement('a')
        link.href = url
        link.download = fileName

        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)

        window.URL.revokeObjectURL(url)
      } catch (error) {
        this.toast.add({
          severity: 'error',
          summary: 'Download Failed',
          detail: `Something went wrong. ${error}`,
          life: 3000,
        })
      }
    },
    viewOnline(file: string) {
      const url = `https://test.iriscommunications.cloud/${file}`
      window.open(url, '_blank')
    },
    copyLink(file: string) {
      const url = `https://test.iriscommunications.cloud/${file}`

      navigator.clipboard.writeText(url).then(() => {
        this.toast.add({
          severity: 'Success',
          summary: 'Link Copied',
          detail: 'The document link has been copied to clipboard.',
          life: 3000,
        })
      })
    },
  },
})
