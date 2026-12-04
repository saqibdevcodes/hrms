import api from '@/utils/axios'

export const getLoanService = () => {
  return {
    getLoanRequests: async (params: any) => {
      const response = await api.get('/loans', { params })
      return response.data
    },
  }
}
