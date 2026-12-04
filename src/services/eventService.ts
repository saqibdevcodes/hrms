import api from "@/utils/axios";

export interface EventMasterItem {
  id: string;
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface VenueMasterItem {
  id: string;
  name: string;
  address?: string;
  capacity?: number;
  contactPerson?: string;
  contactNumber?: string;
  notes?: string;
  isActive?: boolean;
}

export interface RequirementMasterNode {
  id: string;
  parentId?: string | null;
  name: string;
  description?: string;
  isActive?: boolean;
  children?: RequirementMasterNode[];
}

export const eventService = {
  // Masters
  async getEventTypes(all = false) {
    const res = await api.get("/events/masters/event-types", { params: { all } });
    return res.data;
  },
  async createEventType(data: { name: string; description?: string }) {
    const res = await api.post("/events/masters/event-types", data);
    return res.data;
  },
  async updateEventType(id: string, data: any) {
    const res = await api.put(`/events/masters/event-types/${id}`, data);
    return res.data;
  },
  async deleteEventType(id: string) {
    const res = await api.delete(`/events/masters/event-types/${id}`);
    return res.data;
  },

  async getVenues(all = false) {
    const res = await api.get("/events/masters/venues", { params: { all } });
    return res.data;
  },
  async createVenue(data: any) {
    const res = await api.post("/events/masters/venues", data);
    return res.data;
  },
  async updateVenue(id: string, data: any) {
    const res = await api.put(`/events/masters/venues/${id}`, data);
    return res.data;
  },
  async deleteVenue(id: string) {
    const res = await api.delete(`/events/masters/venues/${id}`);
    return res.data;
  },

  async getRequirementsTree(all = false) {
    const res = await api.get("/events/masters/requirements", { params: { all } });
    return res.data;
  },
  async createRequirement(data: { parentId?: string | null; name: string; description?: string }) {
    const res = await api.post("/events/masters/requirements", data);
    return res.data;
  },
  async updateRequirement(id: string, data: any) {
    const res = await api.put(`/events/masters/requirements/${id}`, data);
    return res.data;
  },
  async deleteRequirement(id: string) {
    const res = await api.delete(`/events/masters/requirements/${id}`);
    return res.data;
  },

  // Events
  async getEvents(params: any) {
    const res = await api.get("/events", { params });
    return res.data;
  },
  async getEventById(id: string) {
    const res = await api.get(`/events/${id}`);
    return res.data;
  },
  async createEvent(data: any) {
    const res = await api.post("/events", data);
    return res.data;
  },
  async updateEvent(id: string, data: any) {
    const res = await api.put(`/events/${id}`, data);
    return res.data;
  },
  async updateEventStatus(id: string, data: { status: string; cancellationReason?: string }) {
    const res = await api.patch(`/events/${id}/status`, data);
    return res.data;
  },
  async acknowledgeAssignment(eventId: string, status: "ACCEPTED" | "DECLINED") {
    const res = await api.post(`/events/${eventId}/acknowledge`, { status });
    return res.data;
  },
  async deleteEvent(id: string) {
    const res = await api.delete(`/events/${id}`);
    return res.data;
  },
  async deleteBulkEvents(ids: string[]) {
    const res = await api.post("/events/bulk-delete", { ids });
    return res.data;
  },

  // Checklists
  async toggleChecklistItem(checklistId: string, completed: boolean) {
    const res = await api.patch(`/events/checklists/${checklistId}`, { completed });
    return res.data;
  },
  async addChecklistItem(eventId: string, title: string) {
    const res = await api.post(`/events/${eventId}/checklists`, { title });
    return res.data;
  },
  async deleteChecklistItem(checklistId: string) {
    const res = await api.delete(`/events/checklists/${checklistId}`);
    return res.data;
  },
};
