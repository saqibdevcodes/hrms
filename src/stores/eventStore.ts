import { defineStore } from "pinia";
import { eventService } from "@/services/eventService";
import type { EventMasterItem, VenueMasterItem, RequirementMasterNode } from "@/services/eventService";

export const useEventStore = defineStore("eventStore", {
  state: () => ({
    events: [] as any[],
    selectedEvent: null as any | null,
    loading: false,
    error: null as string | null,

    // Summary Statistics
    summary: {
      totalEvents: 0,
      upcomingEvents: 0,
      todaysEvents: 0,
      inProgress: 0,
      completed: 0,
      cancelled: 0,
      nextUpcomingEvent: null as any | null,
    },

    // Pagination
    pagination: {
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 1,
    },

    // Active Filters
    filters: {
      search: "",
      startDate: "",
      endDate: "",
      eventType: "",
      venueId: "",
      mode: "",
      priority: "",
      status: "",
      assignedEmployeeId: "",
      isOutsourced: undefined as boolean | undefined,
    },

    // Predefined Masters
    eventTypesMaster: [] as EventMasterItem[],
    venuesMaster: [] as VenueMasterItem[],
    requirementsTree: [] as RequirementMasterNode[],

    // Modals visibility
    showFormModal: false,
    showDetailModal: false,
    showCancelModal: false,
    editingEventId: null as string | null,
    cancellingEventId: null as string | null,
  }),

  actions: {
    async fetchEvents(page = 1, queryParams?: any) {
      this.loading = true;
      this.error = null;
      try {
        if (queryParams) {
          if (queryParams.limit) this.pagination.limit = Number(queryParams.limit);
          if (queryParams.search !== undefined) this.filters.search = queryParams.search;
          if (queryParams.mode !== undefined) this.filters.mode = queryParams.mode;
          if (queryParams.priority !== undefined) this.filters.priority = queryParams.priority;
          if (queryParams.status !== undefined) this.filters.status = queryParams.status;
          if (queryParams.startDate !== undefined) this.filters.startDate = queryParams.startDate;
        }

        const params = {
          page,
          limit: this.pagination.limit,
          search: this.filters.search || undefined,
          startDate: this.filters.startDate || undefined,
          endDate: this.filters.endDate || undefined,
          eventType: this.filters.eventType || undefined,
          venueId: this.filters.venueId || undefined,
          mode: this.filters.mode || undefined,
          priority: this.filters.priority || undefined,
          status: this.filters.status || undefined,
          assignedEmployeeId: this.filters.assignedEmployeeId || undefined,
          isOutsourced: this.filters.isOutsourced !== undefined ? this.filters.isOutsourced : undefined,
        };

        const res = await eventService.getEvents(params);
        if (res.success) {
          this.events = res.data.events;
          this.pagination = res.data.pagination;
          this.summary = res.data.summary;
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message || "Failed to fetch events";
      } finally {
        this.loading = false;
      }
    },

    async fetchEventById(id: string) {
      this.loading = true;
      try {
        const res = await eventService.getEventById(id);
        if (res.success) {
          this.selectedEvent = res.data;
        }
      } catch (err: any) {
        this.error = err.response?.data?.message || err.message;
      } finally {
        this.loading = false;
      }
    },

    async fetchMasters() {
      try {
        const [typesRes, venuesRes, reqsRes] = await Promise.all([
          eventService.getEventTypes(true),
          eventService.getVenues(true),
          eventService.getRequirementsTree(true),
        ]);

        if (typesRes.success) this.eventTypesMaster = typesRes.data;
        if (venuesRes.success) this.venuesMaster = venuesRes.data;
        if (reqsRes.success) this.requirementsTree = reqsRes.data;
      } catch (err: any) {
        console.error("Error loading event masters:", err);
      }
    },

    async createEvent(eventData: any) {
      this.loading = true;
      try {
        const res = await eventService.createEvent(eventData);
        if (res.success) {
          await this.fetchEvents(1);
          this.showFormModal = false;
          return res;
        }
      } catch (err: any) {
        throw new Error(err.response?.data?.message || err.message || "Failed to create event");
      } finally {
        this.loading = false;
      }
    },

    async updateEvent(id: string, eventData: any) {
      this.loading = true;
      try {
        const res = await eventService.updateEvent(id, eventData);
        if (res.success) {
          await this.fetchEvents(this.pagination.page);
          this.showFormModal = false;
          return res;
        }
      } catch (err: any) {
        throw new Error(err.response?.data?.message || err.message || "Failed to update event");
      } finally {
        this.loading = false;
      }
    },

    async updateEventStatus(id: string, status: string, cancellationReason?: string) {
      this.loading = true;
      try {
        const res = await eventService.updateEventStatus(id, { status, cancellationReason });
        if (res.success) {
          await this.fetchEvents(this.pagination.page);
          if (this.selectedEvent && this.selectedEvent.id === id) {
            await this.fetchEventById(id);
          }
          this.showCancelModal = false;
          return res;
        }
      } catch (err: any) {
        throw new Error(err.response?.data?.message || err.message || "Failed to update status");
      } finally {
        this.loading = false;
      }
    },

    async acknowledgeAssignment(eventId: string, status: "ACCEPTED" | "DECLINED") {
      this.loading = true;
      try {
        const res = await eventService.acknowledgeAssignment(eventId, status);
        if (res.success) {
          await this.fetchEventById(eventId);
          await this.fetchEvents(this.pagination.page);
          return res;
        }
      } catch (err: any) {
        throw new Error(err.response?.data?.message || err.message || "Failed to update RSVP status");
      } finally {
        this.loading = false;
      }
    },

    async deleteEvent(id: string) {
      this.loading = true;
      try {
        const res = await eventService.deleteEvent(id);
        if (res.success) {
          await this.fetchEvents(this.pagination.page);
          return res;
        }
      } catch (err: any) {
        throw new Error(err.response?.data?.message || err.message || "Failed to delete event");
      } finally {
        this.loading = false;
      }
    },

    async deleteBulkEvents(ids: string[]) {
      this.loading = true;
      try {
        const res = await eventService.deleteBulkEvents(ids);
        if (res.success) {
          await this.fetchEvents(this.pagination.page);
          return res;
        }
      } catch (err: any) {
        throw new Error(err.response?.data?.message || err.message || "Failed to delete events");
      } finally {
        this.loading = false;
      }
    },

    async toggleChecklistItem(checklistId: string, completed: boolean) {
      try {
        const res = await eventService.toggleChecklistItem(checklistId, completed);
        if (res.success && this.selectedEvent) {
          const item = this.selectedEvent.checklists.find((c: any) => c.id === checklistId);
          if (item) item.completed = completed;
        }
      } catch (err: any) {
        console.error("Checklist toggle error:", err);
      }
    },

    async fetchEventTypesMaster() {
      try {
        const res = await eventService.getEventTypes();
        if (res.success) {
          this.eventTypesMaster = res.data;
        }
      } catch (err: any) {
        console.error("Failed to fetch event types master:", err);
      }
    },

    async fetchVenuesMaster() {
      try {
        const res = await eventService.getVenues();
        if (res.success) {
          this.venuesMaster = res.data;
        }
      } catch (err: any) {
        console.error("Failed to fetch venues master:", err);
      }
    },

    async fetchRequirementsTree() {
      try {
        const res = await eventService.getRequirementsTree();
        if (res.success) {
          this.requirementsTree = res.data;
        }
      } catch (err: any) {
        console.error("Failed to fetch requirements tree:", err);
      }
    },

    async openFormModal(eventId?: string) {
      if (eventId) {
        this.editingEventId = eventId;
        await this.fetchEventById(eventId);
      } else {
        this.editingEventId = null;
        this.selectedEvent = null;
      }
      this.showFormModal = true;
    },

    openCreateModal() {
      this.editingEventId = null;
      this.showFormModal = true;
    },

    async openEditModal(event: any) {
      this.editingEventId = event.id;
      await this.fetchEventById(event.id);
      this.showFormModal = true;
    },

    async openDetailModal(eventId: string) {
      await this.fetchEventById(eventId);
      this.showDetailModal = true;
    },

    openCancelModal(eventId: string) {
      this.cancellingEventId = eventId;
      this.showCancelModal = true;
    },

    resetFilters() {
      this.filters = {
        search: "",
        startDate: "",
        endDate: "",
        eventType: "",
        venueId: "",
        mode: "",
        priority: "",
        status: "",
        assignedEmployeeId: "",
        isOutsourced: undefined,
      };
      this.fetchEvents(1);
    },
  },
});
